import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { api, base, loginAs, ok, service } from "../local.mjs";
import { models } from "../../supabase/demo/catalogue.mjs";
import { demoCatalogue } from "../catalogue-fixtures.mjs";
let fixtures;
test.afterEach(async()=>{ await fixtures?.cleanup(); fixtures=undefined; });

test("Estimation personnalisée · rectangle, rond, langue, guide et demande", async ({
  page,
  context,
}) => {
  const adminFixture = await loginAs("mohamed");
  fixtures = await demoCatalogue(["ronde-en-noyer", "rive-transparente"], adminFixture.token);
  const [round, river] = fixtures.models;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .locator("#accueil")
    .getByRole("link", { name: "Voir les tables à manger", exact: true })
    .click();
  await expect(page).toHaveURL(base + "/tables-a-manger/");
  await page.locator(".modelGrid a.reviewCardVisual[href$='/"+round.slug+"/']").click();
  const price = page.locator(".estimate strong");
  const measure = page.locator(".customize .measureGrid input").first();
  await expect(page.locator(".productRequestAction")).toBeEnabled();
  await expect(measure).toHaveValue("120");
  await expect(price).toHaveText(/5\D?400 à 6\D?900 MAD/);
  await measure.fill("130");
  await expect(price).toHaveText(/6\D?009,38 à 7\D?678,65 MAD/);
  await measure.fill("151");
  await expect(price).toContainText("sur devis");
  await page.goto("/tables-a-manger/");
  await page.locator(".modelGrid a.reviewCardVisual[href$='/"+river.slug+"/']").click();
  await expect(page.locator(".productRequestAction")).toBeEnabled();
  await expect(measure).toHaveValue("220");
  await expect(price).toHaveText(/17\D?000 à 21\D?000 MAD/);
  await measure.fill("230");
  await expect(price).toHaveText(/17\D?595 à 21\D?735 MAD/);
  await page.locator(".langMenu summary").first().click();
  await page.locator(".langMenu a[lang=en]").first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(measure).toHaveValue("230");
  await expect(price).toHaveText("17,595 – 21,735 MAD");
  await page.locator(".guideLink").click();
  await expect(page).toHaveURL(base + "/en/guides/dining-table-dimensions/");
  await page
    .locator("a.guideReturn[href='/en/dining-tables/"+river.slug+"/']")
    .click();
  await expect(page).toHaveURL(base + "/en/dining-tables/"+river.slug+"/");
  await expect(measure).toHaveValue("230");
  await expect(price).toHaveText("17,595 – 21,735 MAD");
  await expect(page.locator(".estimate")).toContainText("excluding delivery");
  await page
    .getByRole("button", { name: "Request a quote for these dimensions" })
    .click();
  await page.locator("input[type=tel]").fill("+12025550119");
  await page
    .locator("form textarea")
    .fill("Recette locale · estimation sur mesure " + randomUUID());
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".inquirySuccess")).toContainText(
    "We’ve received your request",
  );
  const reference = await page.locator(".inquirySuccess strong").innerText();
  const { snapshot, language } = ok(
    await service
      .from("inquiries")
      .select("snapshot,language")
      .eq("reference", reference)
      .single(),
  );
  expect(language).toBe("en");
  expect(snapshot).toMatchObject({
    model: "Rive transparente",
    finish: "Résine transparente",
    dims: { longueur: 230, largeur: 100, hauteur: 75 },
    price: { min: 1759500, max: 2173500, demo: true },
    currency: "MAD",
    deliveryIncluded: false,
  });
  const admin = await loginAs("mohamed");
  await context.addCookies([
    { name: "bd-access", value: admin.token, url: base },
  ]);
  await page.goto("/dashboard/demandes/" + reference + "/");
  await expect(page.locator(".deskCaseDimensions")).toContainText("230 × 100 × 75 cm");
  await expect(page.locator(".deskEstimate")).toContainText(
    /17\D?595 à 21\D?735 MAD · excluding delivery/,
  );
  console.log("Demande fictive vérifiée au dashboard " + reference);
});

test("Dashboard · modifier une plage tarifaire et conserver le tarif exact", async ({
  page,
  context,
}) => {
  const admin = await loginAs("mohamed");
  const demo = models.find((m) => m.slug === "ronde-en-noyer");
  const id = randomUUID();
  const model = {
    ...demo,
    id,
    slug: "test-plage-" + id,
    name: "Table de recette · plage tarifaire",
    status: "brouillon",
    version: 0,
  };
  expect((await api("admin/modele", model, admin.token)).status).toBe(200);
  try {
    await context.addCookies([
      { name: "bd-access", value: admin.token, url: base },
    ]);
    await page.goto("/dashboard/catalogue/" + id + "/");
    await page.getByLabel("Part variable du tarif (%)").fill("80");
    const maximum = page
      .locator(".priceRule fieldset")
      .filter({ hasText: "Dimensions maximales" });
    await maximum.getByLabel("Diamètre (cm)").fill("135");
    await page.getByRole("button", { name: "Enregistrer le modèle" }).click();
    await expect(page).toHaveURL(base + "/dashboard/catalogue/");
    const saved = ok(
      await service.from("models").select("config").eq("id", id).single(),
    ).config.prices[0];
    expect(saved).toMatchObject({
      min: 540000,
      max: 690000,
      demo: true,
      sizeRule: { variablePercent: 80, to: { diametre: 135, hauteur: 80 } },
    });
  } finally {
    ok(await service.from("models").update({ status: "retire" }).eq("id", id));
  }
});
