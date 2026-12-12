import { test, expect } from "@playwright/test";
import { api, base, loginAs, ok, service } from "../local.mjs";
import { demoCatalogue } from "../catalogue-fixtures.mjs";
let staff;
let fixtures;
test.beforeAll(async () => {
  staff = await loginAs("mohamed");
  fixtures = await demoCatalogue(["bords-naturels"], staff.token, { fixedSlugs: true });
});
test.afterAll(async () => { await fixtures?.cleanup(); });

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
});
const cases = [
  {
    lang: "fr",
    collection: "/tables-a-manger/",
    model: "/tables-a-manger/bords-naturels/",
    delivery: "/livraison/",
    guide: "/guides/dimensions-table-a-manger/",
    phone: "+212600000012",
    note: "Essai local, résident à Marrakech.",
    heading: "Recevoir votre table au Maroc",
    detail: "4 à 5 semaines",
    ask: "Demander un devis pour ces dimensions",
    send: "Envoyer ma demande",
    success: "Votre demande a bien été reçue",
    invalid: "indicatif international",
    excluded: "hors livraison",
  },
  {
    lang: "ar",
    collection: "/ar/tawilat-taam/",
    model: "/ar/tawilat-taam/bords-naturels/",
    delivery: "/ar/tawsil/",
    guide: "/ar/adilla/maqasat/",
    phone: "+١٢٠٢٥٥٥٠١٢٨",
    note: "طلب تجريبي من خارج المغرب لمنزل في طنجة.",
    heading: "الطلب من الخارج للاستلام داخل المغرب",
    detail: "الشخص الذي سيستلم الطاولة",
    ask: "اطلب عرض سعر لهذه المقاسات",
    send: "إرسال الطلب",
    success: "توصلنا بطلبك",
    invalid: "رمز الاتصال الدولي",
    excluded: "من دون رسوم التوصيل",
  },
  {
    lang: "en",
    collection: "/en/dining-tables/",
    model: "/en/dining-tables/bords-naturels/",
    delivery: "/en/delivery/",
    guide: "/en/guides/dining-table-dimensions/",
    phone: "+12025550129",
    note: "Test order from Canada for delivery in Ghana.",
    heading: "International shipping",
    detail: "shipping cost and delivery timeframe in your quote",
    ask: "Request a quote for these dimensions",
    send: "Send request",
    success: "We’ve received your request",
    invalid: "international calling code",
    excluded: "excluding delivery",
  },
];
for (const c of cases) {
  test(
    "Parcours mobile jusqu’à la confirmation · " + c.lang,
    async ({ page }, info) => {
      const note = c.note + " " + crypto.randomUUID();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(c.delivery);
      await expect(page.locator("html")).toHaveAttribute("lang", c.lang);
      await expect(page.locator("html")).toHaveAttribute(
        "dir",
        c.lang === "ar" ? "rtl" : "ltr",
      );
      await expect(
        page.getByRole("heading", { name: c.heading, exact: true }),
      ).toBeVisible();
      await expect(page.locator("article")).toContainText(c.detail);
      await page.goto(c.collection);
      await expect(page).toHaveURL(base + c.collection);
      await expect(page.locator('.modelGrid a.reviewCardVisual[href="' + c.model + '"]')).toHaveCount(1);
      await page
        .locator('main a[href="' + c.model + '"]')
        .first()
        .click();
      await expect(page).toHaveURL(base + c.model);
      const photograph = page.locator('.productPhoto img');
      await expect(photograph).toHaveAttribute('srcset', /\d+w/);
      await photograph.scrollIntoViewIfNeeded();
      await expect.poll(() => photograph.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
      if (c.lang !== "fr")
        await expect(
          page.getByText("Présenter mon projet", { exact: true }),
        ).toHaveCount(0);
      const inputs = page.locator(".measureGrid input");
      await inputs.first().fill("217");
      await page.locator("a.guideLink").click();
      await expect(page).toHaveURL(base + c.guide);
      await page.locator('a.guideReturn[href="' + c.model + '"]').click();
      await expect(inputs.first()).toHaveValue("217");
      await expect(page.locator(".estimate strong")).toContainText(
        /14\D?714.*17\D?867.*MAD/,
      );
      await inputs.first().fill("200");
      await expect(page.locator(".estimate strong")).toContainText("MAD");
      await expect(page.locator(".estimate")).toContainText(c.excluded);
      await expect(page.locator("form.formstack")).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(390);
      await page.screenshot({
        path: info.outputPath("modele-" + c.lang + ".png"),
      });
      await page.getByRole("button", { name: c.ask, exact: true }).click();
      const form = page.locator("form.formstack");
      await expect(form.locator("[required]")).toHaveCount(1);
      await form.getByRole("button", { name: c.send }).click();
      await expect(form.getByRole("alert")).toContainText(c.invalid);
      await expect(form.locator("input[type=tel]")).toBeFocused();
      await form.locator("input[type=tel]").fill(c.phone);
      await form.locator("textarea").fill(note);
      if (c.lang === "ar")
        await form
          .locator("input[type=file]")
          .setInputFiles("supabase/demo/photos/bords-naturels.webp");
      await form.getByRole("button", { name: c.send }).click();
      await expect(page.locator(".success")).toContainText(c.success, {
        timeout: c.lang === "ar" ? 60000 : 20000,
      });
      const ref = await page.locator(".success strong").innerText();
      const q = ok(
        await service
          .from("inquiries")
          .select("*")
          .eq("reference", ref)
          .single(),
      );
      expect(q).toMatchObject({
        language: c.lang,
        note,
        landing_path: c.delivery,
        snapshot: {
          model: "Bords naturels",
          currency: "MAD",
          deliveryIncluded: false,
          dims: { longueur: 200, largeur: 95, hauteur: 75 },
          price: { min: 1400000, max: 1700000, demo: true },
        },
      });
      const cookie = { cookie: "bd-access=" + staff.token };
      const dash = await page.request.get("/dashboard/demandes/" + ref + "/", {
        headers: cookie,
      });
      expect(dash.status()).toBe(200);
      const dashboard = await dash.text();
      expect(dashboard).toContain(note);
      const quote = await page.request.get(
        "/dashboard/demandes/" + ref + "/devis/",
        { headers: cookie },
      );
      expect(quote.status()).toBe(200);
      expect(await quote.text()).toContain(
        'class="quotePaper" lang="' +
          c.lang +
          '" dir="' +
          (c.lang === "ar" ? "rtl" : "ltr") +
          '"',
      );
      expect(
        ok(await service.from("inquiries").select("id").eq("note", note)),
      ).toHaveLength(1);
      expect(dashboard).toContain(">" + c.lang.toUpperCase() + "<");
      if (c.lang === "ar") {
        const image = ok(
          await service
            .from("inspiration_images")
            .select("id")
            .eq("inquiry_id", q.id)
            .single(),
        );
        const path = "/api/admin/image/?id=" + image.id;
        expect((await page.request.get(path)).status()).toBe(401);
        expect(
          (await page.request.get(path, { headers: cookie })).status(),
        ).toBe(200);
      }
      await info.attach("Demande fictive", {
        body: ref,
        contentType: "text/plain",
      });
      expect(errors).toEqual([]);
    },
  );
}
test("Alternatives HTML, canoniques, retrait et sitemap", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const c of cases)
    for (const key of ["model", "delivery", "guide", "collection"]) {
      const res = await request.get(c[key]);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain('lang="' + c.lang + '"');
      expect(html).toContain('rel="canonical" href="' + base + c[key] + '"');
      for (const alt of cases)
        expect(html).toMatch(
          new RegExp(
            'hrefLang="' + alt.lang + '" href="' + base + alt[key] + '"',
            "i",
          ),
        );
      if (key === "model") expect(sitemap).not.toContain(base + c[key]);
      else expect(sitemap).toContain(base + c[key]);
      expect(html).toContain("noindex");
    }
  for (const path of [
    "/en/dining-tables/ronde-fumee/",
    "/ar/france/",
    "/realisations/prototype/",
  ])
    expect((await request.get(path)).status()).toBe(404);
});
test("Le guide budget compare à dimensions égales", async ({ page }) => {
  await page.goto("/guides/prix-table-noyer/");
  const links = page.locator("article a[href*='?format=']");
  await expect(links).toHaveCount(2);
  const urls = await links.evaluateAll((nodes) =>
    nodes.map((a) => new URL(a.href).search),
  );
  expect(urls[0]).toBe(urls[1]);
  const comparison = new URLSearchParams(urls[1]);
  await expect(page.locator("article")).not.toContainText("14 000");
  await links.nth(1).click();
  await expect(page.getByLabel("Longueur (cm)")).toHaveValue(comparison.get("longueur"));
  await expect(page.getByLabel("Largeur (cm)")).toHaveValue(comparison.get("largeur"));
  const slug = new URL(page.url()).pathname.split('/').at(-2);
  const model = ok(await service.from('models').select('*').eq('slug', slug).single());
  const result = await api('estimation', { id: model.id, dims: Object.fromEntries([...comparison].filter(([key]) => key !== 'format').map(([key, value]) => [key, Number(value)])), finish: model.config.finish, duo: false });
  expect(result.status).toBe(200);
  const { snapshot } = await result.json();
  const amount = snapshot.startingPriceCents ?? snapshot.price?.min;
  if (amount != null) await expect(page.locator('.estimate strong')).toContainText(new Intl.NumberFormat('fr').format(amount / 100));
  else await expect(page.locator('.estimate strong')).toHaveText('Sur devis');
});
test("Projet sur mesure sans photo", async ({ page }) => {
  await page.goto("/projet-sur-mesure/");
  await page.locator("form input[type=tel]").fill("+12025550132");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(page.locator(".success strong")).toBeVisible();
});
