import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { base, client, loginAs, ok, service } from "../local.mjs";

const site = process.env.GUIDE_TEST_URL || base;
if (new URL(site).hostname !== "127.0.0.1") throw Error("Recette Guides locale uniquement.");
test.use({ baseURL: site });

const english = "/en/guides/coffee-table-dimensions/";
const french = "/guides/dimensions-table-basse/";
const arabic = "/ar/adilla/maqasat-tawilat-qahwa/";
const oldEnglish = "/en/coffee-table-dimensions/";

async function authenticate(context) {
  const { token } = await loginAs("mohamed");
  await context.addCookies([{ name: "bd-access", value: token, url: site }]);
}

async function save(page, mode = "Enregistrer le brouillon") {
  await page.getByRole("button", { name: mode, exact: true }).click();
  await expect(page.locator(".guidePublish [role=status]")).toContainText(
    mode === "Publier" ? "Traduction publiée" : "Brouillon enregistré",
  );
}

test("Guides A · révision privée, publication et retrait de la seule version EN", async ({ page, context, browser }) => {
  test.setTimeout(210000);
  await authenticate(context);
  const seed = ok(await service.from("guides").select("id").eq("kind", "coffeeGuide").single());
  const original = ok(await service.from("guide_translations").select("*").eq("guide_id", seed.id).eq("language", "en").single());
  expect(original.published).toBeTruthy();
  expect(original.draft, "Utiliser une base de recette sans brouillon éditorial EN en cours.").toEqual(original.published);
  const editor = `/dashboard/guides/${seed.id}/?lang=en`;
  const visitor = await browser.newContext({ baseURL: site });
  const publicPage = await visitor.newPage();
  const revision = "Coffee table dimensions · local guide test";
  let altered = false;
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(editor);
    await expect(page.getByLabel("Titre", { exact: true })).toHaveValue(original.draft.title);
    if (process.env.GUIDE_CAPTURES === "1") {
      await page.evaluate(() => document.activeElement?.blur());
      await page.screenshot({ path: ".local/recette-guides/editeur-mobile.png", fullPage: false });
    }
    await page.getByLabel("Titre", { exact: true }).fill(revision);
    altered = true;
    await save(page);
    await page.reload();
    await expect(page.getByLabel("Titre", { exact: true })).toHaveValue(revision);
    const previewPopup = page.waitForEvent("popup");
    await page.getByRole("link", { name: /Ouvrir l’aperçu privé/ }).click();
    const preview = await previewPopup;
    await expect(preview.getByRole("heading", { name: revision, exact: true })).toBeVisible();
    await expect(preview.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const previewUrl = new URL(preview.url()).pathname;
    const authorized = await context.request.get(previewUrl);
    expect(authorized.headers()["x-robots-tag"]).toMatch(/noindex/);
    expect(authorized.headers()["cache-control"]).toMatch(/no-store/);
    const unauthorized = await visitor.request.get(previewUrl, { maxRedirects: 0 });
    expect(unauthorized.status()).toBe(307);
    expect(unauthorized.headers().location).toContain("/dashboard/connexion/");
    await preview.close();
    await publicPage.goto(english);
    await expect(publicPage.getByRole("heading", { level: 1 })).toHaveText(original.published.title);
    const publicRows = ok(await client().from("published_guides").select("content").eq("id", seed.id).eq("language", "en"));
    expect(publicRows[0].content.title).toBe(original.published.title);
    expect(publicRows[0].content.exampleModelId).toBe(original.published.exampleModelId);
    const privateRows = await client().from("guide_translations").select("draft").eq("guide_id", seed.id);
    expect(privateRows.error || privateRows.data?.length === 0).toBeTruthy();

    await save(page, "Publier");
    const published = ok(await service.from("guide_translations").select("published").eq("guide_id", seed.id).eq("language", "en").single());
    expect(published.published.exampleModelId).toBe(original.published.exampleModelId);
    await publicPage.goto("/en/coffee-tables/ronde-fumee/");
    const measure = publicPage.locator(".customize .measureGrid input").first();
    await expect(publicPage.locator(".productRequestAction")).toBeEnabled();
    await measure.fill("72");
    await publicPage.locator(".guideLink").click();
    await expect(publicPage).toHaveURL(site + english);
    await expect(publicPage.getByRole("heading", { level: 1 })).toHaveText(revision);
    await publicPage.getByRole("link", { name: "Resume my configuration", exact: true }).click();
    await expect(measure).toHaveValue("72");

    await page.getByRole("button", { name: "Retirer la traduction" }).click();
    await expect(page.locator(".guidePublish [role=status]")).toContainText("Traduction retirée");
    expect((await publicPage.goto(english)).status()).toBe(404);
    expect((await publicPage.goto(french)).status()).toBe(200);
    await expect(publicPage.locator("link[rel=alternate][hreflang=en]")).toHaveCount(0);
    await publicPage.locator(".langMenu summary").first().click();
    await expect(publicPage.locator(".langMenu a[lang=en]")).toHaveCount(0);
    expect((await publicPage.goto(arabic)).status()).toBe(200);
    expect((await visitor.request.get("/sitemap.xml")).ok()).toBeTruthy();
    const sitemap = await (await visitor.request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain(english);
    expect(sitemap).toContain(french);
    expect(sitemap).toContain(arabic);
    for (const path of ["/en/guides/", "/en/coffee-tables/", "/en/coffee-tables/ronde-fumee/"]) {
      await publicPage.goto(path);
      await expect(publicPage.locator(`a[href="${english}"]`)).toHaveCount(0);
    }
    await save(page, "Publier");
    const redirect = await visitor.request.get(oldEnglish, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe(english);
    expect((await publicPage.goto(english)).status()).toBe(200);
  } finally {
    if (altered) {
      await page.goto(editor);
      await page.getByLabel("Titre", { exact: true }).fill(original.published.title);
      await save(page, "Publier");
    }
    await visitor.close();
  }
});

test("Guides B · créer un guide FR supplémentaire, le mettre en avant et le déplacer", async ({ page, context, browser }) => {
  test.setTimeout(210000);
  await authenticate(context);
  const visitor = await browser.newContext({ baseURL: site });
  const publicPage = await visitor.newPage();
  const placement = ok(await service.from("guide_placements").select("*").eq("id", 1).single());
  const beforeCount = ok(await client().from("published_guides").select("id").eq("language", "fr")).length;
  const coffee = ok(await client().from("models").select("id,name").eq("category", "tables-basses")
    .eq("slug", "ronde-fumee").eq("status", "publie").single());
  const slug = "guide-recette-" + randomUUID().slice(0, 8);
  const url = `/guides/${slug}/`, title = "Guide de recette · préparer la pièce";
  let id, image, placementsChanged = false;
  try {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/dashboard/guides/");
    await page.getByRole("button", { name: "Créer un guide" }).click();
    await expect(page).toHaveURL(/\/dashboard\/guides\/[0-9a-f-]{36}\//);
    id = new URL(page.url()).pathname.split("/").at(-2);
    await page.getByLabel("Titre", { exact: true }).fill(title);
    await page.getByLabel("Résumé de carte", { exact: true }).fill("Une liste de vérifications pour préparer l’arrivée d’une table.");
    await page.getByLabel("Introduction", { exact: true }).fill("Commencez par mesurer les passages jusqu’à la pièce.");
    await page.getByRole("button", { name: "Ajouter une section" }).click();
    await page.getByLabel("Titre de section").fill("Mesurer les accès");
    await page.getByLabel("Paragraphes").fill("Mesurez le cadre de la porte et les paliers.");
    await page.getByLabel("Libellé du CTA").fill("Voir la livraison");
    await page.getByLabel("Destination du CTA").fill("/livraison/");
    await page.getByLabel("Description SEO").fill("Préparer les accès avant la livraison d’une table en noyer.");
    await page.getByLabel("Titre SEO facultatif").fill("Préparer la livraison d’une table · Recette");
    await page.getByLabel("Slug").fill("dimensions-table-basse");
    await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
    await expect(page.locator(".guidePublish [role=alert]")).toContainText("Cette URL est réservée");
    await page.getByLabel("Slug").fill(slug);
    const articlePhoto = page.getByRole("group", { name: "Photo de l’article", exact: true });
    await articlePhoto.getByLabel("Importer une photo").setInputFiles("supabase/demo/photos/ronde-fumee.webp");
    await articlePhoto.getByLabel("Texte alternatif").fill("Table ronde dans le salon de recette");
    await page.getByRole("combobox", { name: "Emplacement de la photo de l’article" }).selectOption("section-1");
    await page.getByRole("combobox", { name: "Modèle présenté en exemple" }).selectOption(coffee.id);
    const cardPhoto = page.getByRole("group", { name: "Photo de la carte", exact: true });
    await cardPhoto.getByLabel("Photo de l’atelier").selectOption("dining");
    await cardPhoto.getByLabel("Texte alternatif").fill("Chaises autour d’une table en noyer");
    await save(page);
    const row = ok(await service.from("guide_translations").select("draft").eq("guide_id", id).eq("language", "fr").single());
    image = row.draft.photo.path;
    expect(row.draft.photoSectionId).toBe("section-1");
    expect(row.draft.exampleModelId).toBe(coffee.id);
    expect((await visitor.request.get("/media/" + image + "?guide=1")).status()).toBe(404);
    expect((await visitor.request.get(url)).status()).toBe(404);
    await save(page, "Publier");
    expect((await publicPage.goto(url)).status()).toBe(200);
    await expect(publicPage.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(publicPage.getByRole("link", { name: "Voir la livraison" })).toHaveAttribute("href", "/livraison/");
    const chapter = publicPage.locator("#section-1");
    await expect(chapter.getByRole("img", { name: "Table ronde dans le salon de recette" })).toBeVisible();
    await expect(chapter.getByRole("link", { name: "Voir ce modèle " + coffee.name })).toHaveAttribute("href", "/tables-basses/ronde-fumee/");
    expect((await visitor.request.get("/media/" + image + "?guide=1")).status()).toBe(200);
    await expect(publicPage).toHaveTitle(/Préparer la livraison d’une table · Recette/);
    await expect(publicPage.locator("link[rel=canonical]")).toHaveAttribute("href", site + url);
    await expect(publicPage.locator("link[rel=alternate][hreflang=en], link[rel=alternate][hreflang=ar]")).toHaveCount(0);
    expect((await visitor.request.get(`/en/guides/${slug}/`)).status()).toBe(404);
    expect((await visitor.request.get(`/ar/adilla/${slug}/`)).status()).toBe(404);

    await page.goto("/dashboard/guides/");
    await page.getByLabel("Accueil · premier guide").selectOption(id);
    await page.getByLabel("Collection · Tables à manger").selectOption(id);
    await page.getByRole("button", { name: "Enregistrer les emplacements" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Emplacements enregistrés" })).toBeVisible();
    placementsChanged = true;
    await publicPage.goto("/");
    const first = publicPage.locator(".homeGuides .guideCard").first();
    await expect(first.getByRole("heading")).toHaveText(title);
    await expect(first.getByRole("img", { name: "Chaises autour d’une table en noyer" })).toBeVisible();
    await publicPage.goto("/tables-a-manger/");
    await expect(publicPage.locator(".collectionGuideInvite a")).toHaveAttribute("href", url);
    await page.getByRole("spinbutton", { name: `Rang · ${title}`, exact: true }).fill("5");
    await page.getByRole("button", { name: `Enregistrer le rang · ${title}` }).click();
    await expect(page.getByRole("status").filter({ hasText: "Rang enregistré" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("spinbutton", { name: `Rang · ${title}`, exact: true })).toHaveValue("5");
    await expect(page.getByLabel("Accueil · premier guide")).toHaveValue(id);
    await publicPage.goto("/guides/");
    await expect(publicPage.locator(".guideIndex .folioCard").first().getByRole("heading")).toHaveText(title);
    await expect(publicPage.locator(".guideIndex .folioCard")).toHaveCount(beforeCount + 1);
    if (process.env.GUIDE_CAPTURES === "1") {
      await page.evaluate(() => {
        document.activeElement?.blur();
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      await page.screenshot({ path: ".local/recette-guides/liste-guides.png", fullPage: true });
    }
    await page.goto(`/dashboard/guides/${id}/?lang=ar`);
    await expect(page.getByLabel("Titre", { exact: true })).toHaveAttribute("dir", "rtl");
  } finally {
    if (id) {
      if (placementsChanged) {
        await page.goto("/dashboard/guides/");
        await page.getByLabel("Accueil · premier guide").selectOption(placement.home_first ?? "");
        await page.getByLabel("Collection · Tables à manger").selectOption(placement.dining ?? "");
        await page.getByRole("button", { name: "Enregistrer les emplacements" }).click();
        await expect(page.getByRole("status").filter({ hasText: "Emplacements enregistrés" })).toBeVisible();
      }
      await page.goto(`/dashboard/guides/${id}/?lang=fr`);
      const withdraw = page.getByRole("button", { name: "Retirer la traduction" });
      if (await withdraw.count()) {
        await withdraw.click();
        await expect(page.locator(".guidePublish [role=status]")).toContainText("Traduction retirée");
        if (image) expect((await visitor.request.get("/media/" + image + "?guide=1")).status()).toBe(404);
      }
      ok(await service.from("guides").delete().eq("id", id));
      if (image) ok(await service.storage.from("catalogue").remove([image]));
    }
    await visitor.close();
  }
});
