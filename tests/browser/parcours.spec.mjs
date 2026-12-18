import { historicalCatalogue } from "../catalogue-request.mjs";
import { test, expect } from "@playwright/test";
import { TOTP } from "otpauth";
import { service, ok, keys, base } from "../local.mjs";
let pilotSlug;
test.afterEach(async ({ context }) => {
  if (!pilotSlug) return;
  const slug = pilotSlug; pilotSlug = undefined;
  const model = ok(await service.from("models").select("*").eq("slug", slug).maybeSingle());
  if (model?.status === "publie") {
    const response = await context.request.post("/api/admin/modele/", { headers: { origin: base }, data: { ...model, status: "retire" } });
    expect(response.status()).toBe(200);
  }
});
test("Publication, estimation, WhatsApp, archive et suivi historique", async ({
  page,
  browser,
}, info) => {
  const name = "Table pilote " + Date.now(),
    slug = name.toLowerCase().replaceAll(" ", "-"),
    account = keys.users.mohamed;
  pilotSlug = slug;
  const logs = [];
  page.on("pageerror", (e) => logs.push(e.message));
  await page.goto("/dashboard/");
  await expect(page).toHaveURL(/connexion/);
  await page.getByLabel("Adresse e-mail").fill(account.email);
  await page.getByLabel("Mot de passe").fill(account.password);
  await page.getByRole("button", { name: "Continuer" }).click();
  await page
    .getByLabel("Code d’authentification")
    .fill(new TOTP({ secret: account.secret }).generate());
  await page.getByRole("button", { name: "Vérifier le code" }).click();
  await expect(
    page.getByRole("heading", { name: "Bureau",exact:true }),
  ).toBeVisible();
  await page.goto('/dashboard/catalogue/nouveau/');
  await page.getByLabel("Nom", { exact: true }).fill(name);
  await page
    .getByLabel("Description française")
    .fill("Une table ronde en noyer pour la recette locale.");
  await page
    .getByLabel("Ajouter une photo")
    .setInputFiles("supabase/demo/photos/ronde-fumee.webp");
  await expect(page.getByLabel("Texte alternatif")).toBeVisible();
  await page.getByRole("button", { name: "Ajouter un tarif" }).click();
  await page.getByLabel("Minimum (DH)").fill("2500");
  await page.getByLabel("Maximum (DH)").fill("3100");
  await page.locator(".priceRow").getByLabel("Diamètre (cm)").fill("85");
  await page.getByLabel("Visibilité").selectOption("publie");
  await page.getByRole("button", { name: "Enregistrer le modèle" }).click();
  await expect(page).toHaveURL(/catalogue\/$/);
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "fr-FR",
  });
  const visitor = await mobile.newPage();
  const events = [];
  await visitor.exposeFunction("measureTest", (...args) => events.push(args));
  await visitor.addInitScript(() => {
    localStorage.setItem("bd-measure", "oui");
    window.gtag = (...args) => window.measureTest(...args);
  });
  await visitor.goto(base + "/tables-basses/");
  await visitor
    .locator('main .modelGrid a.reviewCardVisual[href="/tables-basses/' + slug + '/"]')
    .click();
  await visitor.getByLabel("Diamètre (cm)").fill("85");
  await expect(visitor.locator(".estimate")).toContainText("3");
  await visitor
    .locator("a.guideLink")
    .click();
  await visitor.locator('a.guideReturn[href="/tables-basses/' + slug + '/"]').click();
  await expect(visitor.getByLabel("Diamètre (cm)")).toHaveValue("85");
  const contacts = ok(
    await service.from("site_settings").select("*").eq("id", 1).single(),
  );
  const saveContact = (version, whatsapp) =>
    page.request.post("/api/admin/contacts/", {
      headers: { origin: base },
      data: {
        version,
        whatsapp,
        email: contacts.email,
        instagram: contacts.instagram || "",
      },
    });
  expect((await saveContact(contacts.version, "+12025550145")).status()).toBe(
    200,
  );
  try {
    await visitor.reload();
    const chat = visitor.locator(".productRequestAction");
    await expect(chat).toHaveAttribute("href", /wa.me\/12025550145/);
    await expect
      .poll(async () => decodeURIComponent(await chat.getAttribute("href")))
      .toContain("85");
    await mobile.route("https://wa.me/**", (r) =>
      r.fulfill({
        status: 200,
        contentType: "text/html",
        body: "Discussion de démonstration",
      }),
    );
    const before = (
      await service
        .from("inquiries")
        .select("id", { count: "exact", head: true })
    ).count;
    const popup = visitor.waitForEvent("popup");
    await chat.click();
    await (await popup).close();
    expect(events.filter((e) => e[1] === "whatsapp_click")).toEqual([
      [
        "event",
        "whatsapp_click",
        { language: "fr", item_category: "tables-basses", item_id: slug },
      ],
    ]);
    expect(
      (
        await service
          .from("inquiries")
          .select("id", { count: "exact", head: true })
      ).count,
    ).toBe(before);
  } finally {
    expect(
      (await saveContact(contacts.version + 1, contacts.whatsapp)).status(),
    ).toBe(200);
  }
  const selected = ok(await service.from("models").select("*").eq("slug",slug).single());
  const ref = await historicalCatalogue({id:selected.id,dims:{diametre:85,hauteur:40},finish:selected.config.finish,duo:false},{phone:"+12025550133",note:"Recette locale API"});
  const row = ok(
    await service.from("inquiries").select("*").eq("reference", ref).single(),
  );
  expect(row.snapshot.dims.diametre).toBe(85);
  expect(row.snapshot.price.min).toBe(250000);
  expect(events.filter((e) => e[1] === "generate_lead")).toEqual([]);
  await page.goto("/dashboard/demandes/" + ref + "/");
  await page.getByRole("link", { name: "Préparer le devis PDF" }).click();
  await page.getByLabel("Prix convenu de la table").fill("2800");
  await page.getByLabel("Frais de livraison").fill("200");
  await page
    .getByLabel("Destination et délai convenus")
    .fill("Livraison à Marrakech dans 5 semaines.");
  await page.getByRole('button', { name: 'Finaliser V1', exact: true }).click();
  await expect(page).toHaveURL(/\?version=1$/);
  await page.pdf({
    path: info.outputPath("devis-test.pdf"),
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
  });
  await page.goto("/dashboard/demandes/" + ref + "/");
  await page.getByText('Consigner l’envoi de V1',{exact:true}).click();
  await page.getByRole('button',{name:'Consigner l’envoi',exact:true}).click();
  await expect(page.getByText(/Envoi consigné le/)).toBeVisible();
  // A historical status is no longer a receipt. Only an explicit version
  // acceptance and the transactional financial workflow can create an order.
  const current=ok(await service.from('inquiries').select('version').eq('id',row.id).single());
  const refused=await page.request.post('/api/admin/statut/',{headers:{origin:base},data:{id:row.id,version:current.version,status:'acompte'}});
  expect(refused.status()).toBe(400);
  expect(ok(await service.from('orders').select('id').eq('inquiry_id',row.id))).toHaveLength(0);
  expect(ok(await service.from('quote_acceptances').select('id').eq('inquiry_id',row.id))).toHaveLength(0);
  await expect(page.locator(".deskEstimate")).toContainText("hors livraison");
  await expect
    .poll(
      async () =>
        ok(
          await service
            .from("inquiries")
            .select("status")
            .eq("id", row.id)
            .single(),
        ).status,
    )
    .toBe("devis");
  await visitor.goto(base + "/projet-sur-mesure/");
  await expect(visitor.locator('input[type=file],input[type=tel]')).toHaveCount(0);
  const beforeChat=ok(await service.from('inquiries').select('id'));
  await visitor.context().route('https://wa.me/**',r=>r.fulfill({status:200,body:'Intercepted'}));
  const popup=visitor.waitForEvent('popup');await visitor.locator('[data-whatsapp-pilot] .productRequestAction').click();await(await popup).close();
  expect(ok(await service.from('inquiries').select('id'))).toEqual(beforeChat);
  // Historical private media permissions are exercised by access.test.mjs.
  const model = ok(
    await service.from("models").select("*").eq("slug", slug).single(),
  );
  await page.request.post("/api/admin/modele/", {
    headers: { origin: base },
    data: { ...model, status: "retire" },
  });
  await page.goto("/dashboard/");
  await page.screenshot({ path: info.outputPath("dashboard-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: info.outputPath("dashboard-mobile.png") });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await mobile.close();
  expect(logs).toEqual([]);
});
test("HTML, métadonnées, liens, visuels et navigation aux six largeurs", async ({
  page,
}, info) => {
  for (const path of [
    "/",
    "/tables-basses/",
    "/tables-basses/ronde-fumee/",
    "/guides/dimensions-table-basse/",
  ]) {
    const r = await page.request.get(path);
    expect(r.status()).toBe(200);
    const html = await r.text();
    expect(html).toMatch(/<h1[\s>]/);
    expect(html).toContain('rel="canonical"');
    expect(html).toContain("<title>");
    expect(html).toContain('name="description"');
    expect(html).toContain('href="/tables-basses/');
    expect(html).toContain("noindex");
  }
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/dashboard/);
  const models = ok(
    await service.from("models").select("id,category,slug,status,config"),
  );
  for (const m of models) {
    const url = base + "/" + m.category + "/" + m.slug + "/";
    if (
      m.status === "publie" &&
      !m.id.startsWith("bd000000-0000-4000-8000-") &&
      !m.config.prices.some((price) => price.demo)
    )
      expect(sitemap).toContain(url);
    else expect(sitemap).not.toContain(url);
  }
  expect(sitemap).toContain(base + "/guides/dimensions-table-basse/");
  expect((await page.request.get("/tables-basses/inexistant/")).status()).toBe(
    404,
  );
  for (const width of [1440, 1024, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width > 900 ? 900 : 844 });
    for (const path of [
      "/",
      "/tables-a-manger/",
      "/tables-basses/ronde-fumee/",
      "/guides/dimensions-table-a-manger/",
      "/guides/dimensions-table-basse/",
      "/projet-sur-mesure/",
    ]) {
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const first = page.locator("main img").first();
      if (await first.count())
        await expect
          .poll(() =>
            first.evaluate((img) => img.complete && img.naturalWidth > 0),
          )
          .toBe(true);
      if (
        [1440, 390].includes(width) &&
        ["/", "/tables-basses/ronde-fumee/"].includes(path)
      ) {
        await page.waitForTimeout(350);
        await page.screenshot({
          path: info.outputPath(
            (path === "/" ? "accueil" : "modele") + "-" + width + ".png",
          ),
        });
      }
    }
  }
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Aller au contenu" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page
    .getByRole("navigation", { name: "Navigation principale" })
    .getByText("Tables à manger")
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Tables à manger",
  );
});
