import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { api, base, loginAs, ok, service } from "../local.mjs";
import { models } from "../../supabase/demo/catalogue.mjs";
import { demoCatalogue } from "../catalogue-fixtures.mjs";
let fixtures;
test.afterEach(async () => { await fixtures?.cleanup(); fixtures = undefined; });
const names = { en: "English", ar: "العربية", fr: "Français" };
function headerLanguageMenu(page) {
  return page.locator(".reviewHeaderActions > .langMenu:visible");
}
async function switchTo(page, lang, destination) {
  const menu = headerLanguageMenu(page);
  await expect(menu).toHaveCount(1);
  await menu.locator("summary").click();
  await menu.getByRole("link", { name: names[lang], exact: true }).click();
  await expect(page).toHaveURL(base + destination);
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
}
test("Ronde fumée · diamètre 85, guide, confirmation et devis anglais", async ({
  page,
  context,
}) => {
  const note = "Réception locale " + randomUUID();
  const { token: fixtureToken } = await loginAs("mohamed");
  fixtures = await demoCatalogue(["ronde-fumee"], fixtureToken);
  const slug = fixtures.models[0].slug;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tables-basses/" + slug + "/");
  await page.locator(".measureGrid input").first().fill("85");
  const amount = page.locator(".estimate strong");
  await expect(amount).toContainText(/2\D?900.*3\D?500.*MAD/);
  for (const [lang, url] of [
    ["ar", "/ar/tawilat-qahwa/" + slug + "/"],
    ["en", "/en/coffee-tables/" + slug + "/"],
  ]) {
    await switchTo(page, lang, url);
    await expect(page.locator("h1")).toHaveText("Ronde fumée");
    await expect(page.locator(".measureGrid input").first()).toHaveValue("85");
    await expect
      .poll(async () =>
        (await amount.innerText())
          .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
          .replace(/[^0-9]/g, ""),
      )
      .toBe("29003500");
    await expect(amount).toContainText("MAD");
  }
  await page.locator(".guideLink").click();
  await expect(page).toHaveURL(base + "/en/guides/coffee-table-dimensions/");
  await switchTo(page, "ar", "/ar/adilla/maqasat-tawilat-qahwa/");
  await page.locator("a.guideReturn").click();
  await expect(page).toHaveURL(base + "/ar/tawilat-qahwa/" + slug + "/");
  await switchTo(page, "en", "/en/coffee-tables/" + slug + "/");
  await page.reload();
  await expect(page.locator(".measureGrid input").first()).toHaveValue("85");
  await expect(amount).toContainText(/2\D?900.*3\D?500.*MAD/);
  await page
    .getByRole("button", { name: "Request a quote for these dimensions" })
    .click();
  await page.locator("input[type=tel]").fill("+12025550119");
  await page.locator("form textarea").fill(note);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".success")).toContainText(
    "We’ve received your request",
  );
  const reference = await page.locator(".success strong").innerText();
  await switchTo(page, "ar", "/ar/tawilat-qahwa/" + slug + "/");
  await expect(page.locator(".success strong")).toHaveText(reference);
  const rows = ok(
    await service
      .from("inquiries")
      .select("reference,language,snapshot")
      .eq("note", note),
  );
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    reference,
    language: "en",
    snapshot: {
      dims: { diametre: 85 },
      currency: "MAD",
      price: { min: 290000, max: 350000 },
    },
  });
  const admin = await loginAs("mohamed");
  await context.addCookies([
    { name: "bd-access", value: admin.token, url: base },
  ]);
  await page.goto("/dashboard/demandes/" + reference + "/devis/");
  await expect(page.locator(".quotePaper")).toHaveAttribute("lang", "en");
  await expect(page.locator(".quotePaper")).toContainText("Smoky resin");
});
test("Guide EN → AR : retour au modèle avant hydratation, bundles React bloqués", async ({ page }) => {
  const { token } = await loginAs("mohamed");
  fixtures = await demoCatalogue(["ronde-fumee"], token);
  const slug = fixtures.models[0].slug;
  let blocked = 0;
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, (route) => { blocked++; return route.abort(); });
  await page.goto("/en/coffee-tables/" + slug + "/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#bd-guide-navigation")).toHaveCount(1);
  await page.locator(".guideLink").click();
  await expect(page).toHaveURL(base + "/en/guides/coffee-table-dimensions/");
  await switchTo(page, "ar", "/ar/adilla/maqasat-tawilat-qahwa/");
  // No wait for a React effect or for the fallback href to change.
  await page.locator("a.guideReturn").click();
  await expect(page).toHaveURL(base + "/ar/tawilat-qahwa/" + slug + "/");
  await expect(page.locator("h1")).toHaveText("Ronde fumée");
  expect(blocked).toBeGreaterThan(0);
});

test("L’article et la livraison gardent leurs équivalents et le clavier", async ({
  page,
}) => {
  for (const [fr, ar, en] of [
    [
      "/guides/prix-table-noyer/",
      "/ar/adilla/taklifat-tawila/",
      "/en/guides/walnut-table-budget/",
    ],
    ["/livraison/", "/ar/tawsil/", "/en/delivery/"],
  ]) {
    await page.goto(fr);
    const menu = headerLanguageMenu(page);
    const chooser = menu.locator("summary");
    await chooser.focus();
    await page.keyboard.press("Enter");
    await expect(menu.locator("a[lang=en]")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(chooser).toBeFocused();
    await switchTo(page, "ar", ar);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("footer")).toContainText("الخصوصية");
    await expect(page.locator("h1")).toContainText(/[\u0600-\u06ff]/);
    await switchTo(page, "en", en);
    await expect(page.locator("footer")).toContainText("Privacy");
    await expect(page.getByRole("banner")).toContainText("The workshop");
    await page.goBack();
    await expect(page).toHaveURL(base + ar);
  }
});
test("Dashboard · traduction complète, manquante et rétablie", async ({
  page,
  context,
}) => {
  const auth = await loginAs("mehdi"),
    id = randomUUID(),
    slug = "revue-" + id;
  const m = {
    ...structuredClone(models[0]),
    id,
    slug,
    name: "Noyer de revue",
    version: 0,
  };
  const draftTitle = "Brouillon " + id;
  m.config.prices = [];
  m.config.translations.ar = {
    title: draftTitle,
    description: "",
    wood: "",
    finishes: {},
    alts: {},
  };
  expect((await api("admin/modele", m, auth.token)).status).toBe(200);
  try {
    await context.addCookies([
      { name: "bd-access", value: auth.token, url: base },
    ]);
    await page.goto("/dashboard/catalogue/" + id + "/");
    await expect(
      page.locator("legend").filter({ hasText: "العربية" }),
    ).toContainText("incomplète");
    const arPath = "/ar/tawilat-qahwa/" + slug + "/",
      enPath = "/en/coffee-tables/" + slug + "/";
    expect((await page.request.get(arPath)).status()).toBe(404);
    const html = await (await page.request.get(enPath)).text();
    expect(html).not.toContain(draftTitle);
    expect(html).not.toContain('hrefLang="ar" href="' + base + arPath);
    const a = models[0].config.translations.ar;
    await page.getByLabel("Titre éditorial AR").fill(a.title);
    await page
      .getByLabel("Description AR", { exact: true })
      .fill(a.description);
    await page.getByLabel("Matière AR", { exact: true }).fill(a.wood);
    for (const [f, value] of Object.entries(a.finishes))
      await page.getByLabel("Finition AR · " + f, { exact: true }).fill(value);
    await page
      .getByLabel("Photo 1 · légende AR", { exact: true })
      .fill(a.alts[m.config.images[0].path]);
    await page.getByRole("button", { name: "Enregistrer le modèle" }).click();
    await expect(page).toHaveURL(base + "/dashboard/catalogue/");
    await page.goto(enPath);
    await switchTo(page, "ar", arPath);
    await expect(page.locator(".productIntro")).toContainText(a.description);
    await expect
      .poll(async () => await (await page.request.get("/sitemap.xml")).text())
      .toContain(base + arPath);
  } finally {
    const current = ok(
      await service.from("models").select("*").eq("id", id).single(),
    );
    expect(
      (await api("admin/modele", { ...current, status: "retire" }, auth.token))
        .status,
    ).toBe(200);
  }
});
