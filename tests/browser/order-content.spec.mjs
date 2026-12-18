import { test, expect } from "@playwright/test";
test.use({ serviceWorkers: 'block' }); // Dedicated PWA coverage: atelier-v1.spec.mjs.
import { randomUUID } from "node:crypto";
import { base as localBase, client, loginAs, ok, service } from "../local.mjs";
import { demoCatalogue } from "../catalogue-fixtures.mjs";
let fixtures;
test.beforeAll(async () => { const { token } = await loginAs("mohamed"); fixtures = await demoCatalogue(["bords-naturels"], token); });
test.afterAll(async () => { await fixtures?.cleanup(); });

const base = process.env.ORDER_TEST_URL || localBase;
if (new URL(base).hostname !== "127.0.0.1") throw Error("Recette des conditions locale uniquement.");
test.use({ baseURL: base });

const settings = "/dashboard/reglages/commande/";
const conditions = settings + "?vue=conditions";
const authenticated = async (context) => {
  const { token } = await loginAs("mohamed");
  await context.addCookies([{ name: "bd-access", value: token, url: base }]);
};
async function original(slot) {
  return ok(await service.from("order_content").select("payload").eq("slot", slot).single()).payload;
}
async function save(page, name) {
  await page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Réglages enregistrés.");
}
async function restore(page, slot, payload) {
  ok(await service.from("order_content").update({ payload }).eq("slot", slot));
  await page.goto(slot === "faq" ? settings : conditions);
  await save(page, slot === "faq" ? "Enregistrer la FAQ" : "Enregistrer les conditions");
}

test("Réglages commande · saisie protégée avant hydratation", async ({ page, context }) => {
  await authenticated(context);
  const scripts = /\/_next\/static\/.*\.js(?:\?|$)/;
  let blocked = 0;
  await page.route(scripts, (route) => { blocked++; return route.abort(); });
  await page.goto(conditions, { waitUntil: "domcontentloaded" });
  const minimum = page.getByLabel("Minimum (semaines)");
  const maximum = page.getByLabel("Maximum (semaines)");
  const submit = page.getByRole("button", { name: "Enregistrer les conditions", exact: true });
  await expect(minimum).toBeDisabled();
  await expect(maximum).toBeDisabled();
  await expect(submit).toBeDisabled();
  expect(blocked).toBeGreaterThan(0);
  await page.unroute(scripts);
  await page.reload();
  await expect(minimum).toBeEnabled();
  await expect(submit).toBeEnabled();
  await minimum.fill("6");
  await maximum.fill("7");
  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await expect(minimum).toHaveValue("6");
  await expect(maximum).toHaveValue("7");
});

test("Conditions · délai FR/EN/AR, calcul et réimpression de V1", async ({ browser, page, context }, info) => {
  test.setTimeout(390000);
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(test.info().project.use.navigationTimeout ?? 20000);
  await authenticated(context);
  await page.setViewportSize({ width: 390, height: 844 });
  const baseline = await original("conditions");
  const guides = () => service.from("guide_translations").select("guide_id,language,draft,published,version")
    .order("guide_id").order("language").then(ok);
  const guideVersions = await guides();
  const quote = ok(await service.from("inquiries").insert({
    channel: "catalogue", phone: "+12025550139", note: "Recette locale conditions", source: "direct", landing_path: "/", language: "en",
    snapshot: { model: "Table de recette", wood: "Noyer", finish: "Résine transparente",
      dims: { longueur: 240, largeur: 100, hauteur: 75 }, price: { min: 1250000, max: 1450000, demo: true },
      deliveryIncluded: false, currency: "MAD" },
  }).select("id,reference,snapshot").single());
  const path = `/dashboard/demandes/${quote.reference}/devis/`;
  const reader = await browser.newContext({ baseURL: base });
  const publicPage = await reader.newPage();
  let changed = false;
  try {
    await page.goto(path);
    await page.getByLabel("Prix convenu de la table").fill("13500");
    await page.getByLabel("Frais de livraison").fill("500");
    await page.getByLabel("Destination et délai convenus").fill("Marrakech — delivery in five weeks");
    await page.getByRole("button", { name: "Finaliser V1" }).click();
    await expect(page).toHaveURL(base + path + "?version=1");
    const paper = page.locator(".quotePaper");
    await expect(paper).toHaveAttribute("lang", "en");
    await expect(paper).toContainText("14,000 MAD");
    const v1 = await paper.innerText();
    await page.pdf({ path: info.outputPath("devis-v1-original.pdf"), format: "A4", preferCSSPageSize: true });

    await page.goto("/dashboard/reglages/");
    await page.getByRole("link", { name: "FAQ et conditions de commande" }).click();
    await page.getByRole("link", { name: "Conditions", exact: true }).click();
    await page.getByLabel("Minimum (semaines)").fill("6");
    await page.getByLabel("Maximum (semaines)").fill("7");
    const newRate = baseline.depositPercent === 40 ? 35 : 40;
    await page.getByLabel("Taux d’acompte").fill(String(newRate));
    await page.getByLabel("Mention affichée avec l’estimation").fill("frais de livraison en supplément");
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.getByLabel("Point de départ")).toHaveAttribute("dir", "rtl");
    await save(page, "Enregistrer les conditions");
    changed = true;
    await page.reload();
    await expect(page.getByLabel("Minimum (semaines)")).toHaveValue("6");
    await expect(page.getByLabel("Maximum (semaines)")).toHaveValue("7");
    await expect(page.getByText("Utilisé sur", { exact: true })).toHaveCount(3);

    for (const [lang, timing, deposit, routes] of [
      ["fr", "6 à 7 semaines", `${newRate} %`, ["/", "/livraison/", "/atelier-et-commande/", "/guides/prix-table-noyer/", "/guides/commander-depuis-etranger/", "/tables-a-manger/rive-transparente/"]],
      ["en", "6 to 7 weeks", `${newRate}%`, ["/en/", "/en/delivery/", "/en/workshop-and-orders/", "/en/guides/walnut-table-budget/", "/en/guides/order-from-abroad/", "/en/dining-tables/rive-transparente/"]],
      ["ar", "٦ إلى ٧ أسابيع", `${newRate}٪`, ["/ar/", "/ar/tawsil/", "/ar/alwarsha-wattalab/", "/ar/adilla/taklifat-tawila/", "/ar/adilla/talab-min-alkharij/", "/ar/tawilat-taam/rive-transparente/"]],
    ]) {
      for (const [index, route] of routes.entries()) {
        expect((await publicPage.goto(route)).status()).toBe(200);
        await expect(publicPage.locator("html")).toHaveAttribute("lang", lang);
        const content = publicPage.locator(index === 0 ? "#etapes" : "main");
        await expect(content).toContainText(timing);
        await expect(content).not.toContainText("{{moroccoTiming}}");
        if (index === 2) await expect(publicPage.locator("#order")).toContainText(deposit);
        if (index === 0) await expect(publicPage.locator("#faq-home-delivery-timing")).toContainText(timing);
      }
    }
    await publicPage.goto("/tables-a-manger/"+fixtures.models[0].slug+"/");
    await expect(publicPage.locator(".estimate")).toContainText("frais de livraison en supplément");
    await publicPage.goto("/tables-a-manger/rive-transparente/");
    await expect(publicPage.locator(".estimate")).toContainText(/livraison comprise/i);
    await page.goto(path + "?version=1");
    await expect(paper).toHaveText(v1, { useInnerText: true });
    await page.pdf({ path: info.outputPath("devis-v1-reimprime.pdf"), format: "A4", preferCSSPageSize: true });
    await page.getByRole("link", { name: "Ouvrir le brouillon" }).click();
    // Global conditions seed a new quote; they must not overwrite this draft's
    // agreed per-quote terms. A changed rate requires an explicit staff edit.
    await expect(page.getByLabel('Acompte (%)',{exact:true})).toHaveValue(String(baseline.depositPercent));
    await page.getByLabel('Acompte (%)',{exact:true}).fill(String(newRate));
    await page.getByLabel("Désignation et précisions").fill("240 × 100 × 75 cm · révision de recette");
    await page.getByRole("button", { name: "Finaliser V2" }).click();
    await expect(page).toHaveURL(base + path + "?version=2");
    const total = 14000, formatter = new Intl.NumberFormat("en");
    const depositRow = paper.locator("dl > div").filter({ has: page.getByText(`${newRate}% deposit`, { exact: true }) });
    await expect(depositRow).toContainText(formatter.format(total * newRate / 100) + " MAD");
    const saved = ok(await service.from("inquiries").select("snapshot").eq("id", quote.id).single());
    expect(saved.snapshot).toEqual(quote.snapshot);
    expect(await guides()).toEqual(guideVersions);
    expect((await client().from("order_content").update({ payload: {} }).eq("slot", "conditions")).error?.code).toBe("42501");
    expect((await reader.request.get(conditions, { maxRedirects: 0 })).status()).toBe(307);
  } finally {
    if (changed) await restore(page, "conditions", baseline);
    ok(await service.from("inquiries").delete().eq("id", quote.id));
    await reader.close();
  }
});

test("FAQ · question partagée, classement, retrait ciblé et ancre depuis un guide", async ({ browser, page, context }) => {
  test.setTimeout(300000);
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(test.info().project.use.navigationTimeout ?? 20000);
  await authenticated(context);
  const baseline = await original("faq");
  const reader = await browser.newContext({ baseURL: base });
  const publicPage = await reader.newPage();
  const display = "Question de recette · Le veinage varie-t-il ?";
  let guideId, changed = false;
  try {
    await page.goto(settings);
    await page.getByLabel("Question à modifier").selectOption("grain");
    await expect(page.getByRole("checkbox", { name: "Accueil · FAQ", exact: true })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: /Fiches des tables · À propos/ })).toBeChecked();
    await page.getByLabel("Question", { exact: true }).fill(display);
    await page.getByLabel("Réponse").fill("Oui. Réponse de recette partagée entre deux groupes.");
    await page.getByRole("button", { name: "Descendre " + display, exact: true }).press("Enter");
    await page.getByRole("checkbox", { name: /Fiches des tables · configurateur/ }).check();
    await save(page, "Enregistrer la FAQ");
    changed = true;
    await page.reload();
    await publicPage.goto("/");
    await expect(publicPage.locator("#faq-home-grain summary")).toHaveText(display);
    await expect(publicPage.locator("#faq .reviewFaqQuestions details").nth(1)).toHaveAttribute("id", "faq-home-grain");
    await publicPage.goto("/tables-a-manger/rive-transparente/");
    await expect(publicPage.locator("#faq-model-grain summary")).toHaveText(display);
    await expect(publicPage.locator("#faq-order-grain")).toHaveCount(1);
    await expect(publicPage.locator(".productQuestions summary").filter({ hasText: display })).toHaveCount(1);
    await page.getByLabel("Question à modifier").selectOption("grain");
    await page.getByRole("checkbox", { name: "Accueil · FAQ", exact: true }).uncheck();
    await page.getByRole("button", { name: "Créer une question" }).click();
    await page.getByLabel("Question", { exact: true }).fill("Question de recette publiée en FR");
    await page.getByLabel("Réponse").fill("La version française seule est prête.");
    await page.getByRole("checkbox", { name: "Accueil · FAQ", exact: true }).check();
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.getByLabel("Question", { exact: true })).toHaveAttribute("dir", "rtl");
    await page.getByLabel("Question", { exact: true }).fill("سؤال غير مكتمل");
    await save(page, "Enregistrer la FAQ");
    await publicPage.goto("/");
    await expect(publicPage.locator("#faq-home-grain")).toHaveCount(1);
    await expect(publicPage.locator("#faq-home-grain summary")).toHaveCount(0);
    await expect(publicPage.locator("#faq")).toContainText("Question de recette publiée en FR");
    await publicPage.goto("/ar/");
    await expect(publicPage.locator("#faq")).not.toContainText("سؤال غير مكتمل");
    await expect(publicPage.locator("#faq-home-confirmation summary")).toContainText("متى يتم تأكيد");
    await publicPage.goto("/en/");
    await expect(publicPage.locator("#faq-home-confirmation summary")).toContainText("When are the price and production timeframe confirmed?");
    await expect(publicPage.locator("#faq")).not.toContainText("Question de recette publiée en FR");
    await publicPage.goto("/tables-a-manger/rive-transparente/");
    await expect(publicPage.locator("#faq-model-grain summary")).toHaveText(display);

    await page.goto("/dashboard/guides/");
    await page.getByRole("button", { name: "Créer un guide" }).click();
    await expect(page).toHaveURL(/\/dashboard\/guides\/[0-9a-f-]{36}\//);
    guideId = new URL(page.url()).pathname.split("/").at(-2);
    const slug = "recette-faq-" + randomUUID().slice(0, 8);
    await page.getByLabel("Titre", { exact: true }).fill("Guide de recette · lien vers une FAQ");
    await page.getByLabel("Résumé de carte", { exact: true }).fill("Lien de recette vers les accès");
    await page.getByLabel("Introduction", { exact: true }).fill("Consultez les informations d’accès.");
    await page.getByRole("button", { name: "Ajouter une section" }).click();
    await page.getByLabel("Titre de section").fill("Préparation");
    await page.getByLabel("Paragraphes").fill("Mesurez les portes.");
    await page.getByLabel("Libellé du CTA").fill("Vérifier les accès");
    const target = "/livraison/#faq-delivery-delivery-access";
    await page.getByLabel("Destination du CTA").fill(target);
    await page.getByLabel("Slug").fill(slug);
    await page.getByLabel("Description SEO").fill("Vérification des accès avant livraison");
    await page.getByRole("button", { name: "Publier", exact: true }).click();
    await expect(page.locator(".guidePublish [role=status]")).toContainText("Traduction publiée");
    await publicPage.goto("/guides/" + slug + "/");
    await publicPage.getByRole("link", { name: "Vérifier les accès" }).click();
    await expect(publicPage).toHaveURL(base + target);
    await expect(publicPage.locator("#faq-delivery-delivery-access summary")).toBeVisible();
    expect((await client().from("order_content").update({ payload: {} }).eq("slot", "faq")).error?.code).toBe("42501");
  } finally {
    if (guideId) {
      await page.goto(`/dashboard/guides/${guideId}/?lang=fr`);
      const unlink = page.getByRole("button", { name: "Retirer la traduction" });
      if (await unlink.count()) {
        await unlink.click();
        await expect(page.locator(".guidePublish [role=status]")).toContainText("Traduction retirée");
      }
      ok(await service.from("guides").delete().eq("id", guideId));
    }
    if (changed) await restore(page, "faq", baseline);
    await reader.close();
  }
});
