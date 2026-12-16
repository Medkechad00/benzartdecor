import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { api, base, client, localContainer, loginAs, ok, service } from "../local.mjs";
import { models } from "../../supabase/demo/catalogue.mjs";

const desk = "/dashboard/catalogue/ordre/";
const publicCards = ".modelGrid a.reviewCardVisual";
const homeCards = ".homeSelectionGrid a.reviewCardVisual";
const baselineHome = ["rive-transparente", "ronde-en-noyer", "ronde-fumee", "riviere-fumee", "bords-naturels", "riviere-verte"];
const displayedSlugs = (page, selector) => page.locator(selector).evaluateAll((links) =>
  links.map((link) => new URL(link.href).pathname.split("/").at(-2)));
const ranked = (form) => form.locator(".displayRanks li").evaluateAll((rows) => rows.map((row) => row.dataset.model));
const coffeeStage = (page) => page.locator('.homeCollectionStagePhoto[data-collection="coffee"]');

async function currentPhoto(stage) {
  const href = await stage.locator("img").getAttribute("src");
  const parsed = new URL(href, base);
  return (parsed.searchParams.get("url") || parsed.pathname).split("/").at(-1);
}

async function saved(form, name) {
  await form.getByRole("button", { name, exact: true }).click();
  await expect(form.getByRole("status")).toHaveText("Réglage enregistré.");
}

test("Catalogue public · ordre indépendant, FR/AR, photo, repli et accès", async ({ page, context, browser }) => {
  test.setTimeout(420000);
  page.setDefaultTimeout(20_000);
  const staff = await loginAs("mohamed");
  await context.addCookies([{ name: "bd-access", value: staff.token, url: base }]);
  const anon = await browser.newContext({ baseURL: base });
  const mobile = await browser.newContext({ baseURL: base, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const publicPage = await anon.newPage();
  publicPage.setDefaultTimeout(20_000);
  const baseline = ok(await service.from("catalogue_display").select("*"));
  expect(baseline.every((row) => row.model_ids === null && row.photo_path === null), "Pile de recette en mode automatique").toBe(true);
  const ids = [randomUUID(), randomUUID()];
  const file = ids[0] + ".webp";
  const source = models.find((model) => model.slug === "ronde-fumee");
  const frame = models.find((model) => model.slug === "cadre-geometrique");
  const fixture = { ...structuredClone(source), id: ids[0], slug: "recette-affichage-" + ids[0], name: "Table de recette · visuel", version: 0 };
  const late = { ...structuredClone(source), id: ids[1], slug: "recette-affichage-" + ids[1], name: "Table de recette · publication tardive", version: 0, status: "brouillon" };
  for (const model of [fixture, late]) model.config.prices = [];
  delete fixture.config.translations.ar;
  delete fixture.config.translations.en;
  const originalGallery = structuredClone(fixture.config.images);
  fixture.config.images = [{ ...originalGallery[0], path: file, alt: "Photo isolée de la collection" }, ...originalGallery];
  async function write(model, patch) {
    const current = ok(await service.from("models").select("*").eq("id", model.id).maybeSingle());
    const response = await api("admin/modele", { ...model, ...patch, version: current?.version ?? 0 }, staff.token);
    expect(response.status, await response.text()).toBe(200);
  }
  const manual = () => page.getByRole("form", { name: "Sélection d’accueil", exact: true });
  const order = () => page.getByRole("form", { name: "Tables basses", exact: true });
  const photo = () => page.getByRole("form", { name: "Photo · Tables basses", exact: true });
  let uploaded = false;
  try {
    ok(await service.storage.from("catalogue").upload(file,
      await readFile("supabase/demo/photos/ronde-fumee.webp"), { contentType: "image/webp", cacheControl: "0" }));
    uploaded = true;
    await publicPage.goto("/");
    const initial = await displayedSlugs(publicPage, homeCards);
    expect(initial).toEqual(baselineHome);
    const fallback = await currentPhoto(coffeeStage(publicPage));
    expect(fallback).toBe("collection-coffee.webp");
    await publicPage.goto("/tables-basses/");
    const defaultCollection = await displayedSlugs(publicPage, publicCards);
    expect(defaultCollection).toContain("cadre-geometrique");

    await write(fixture, { status: "publie" });
    await write(late, { status: "brouillon" });
    await page.goto("/dashboard/catalogue/");
    const privateOrder = await page.locator(".deskCatalog h3").allTextContents();
    expect(privateOrder.length).toBeGreaterThan(0);
    await page.getByRole("link", { name: "Ordre et mise en avant" }).click();
    await expect(page).toHaveURL(base + desk);
    await expect(manual().getByRole("radio", { name: "Automatique", exact: true })).toBeChecked();
    await manual().getByRole("radio", { name: "Manuelle", exact: true }).check();
    const desired = [source.id, fixture.id, frame.id];
    for (const id of [source.id, frame.id, fixture.id]) {
      await manual().getByLabel("Modèle à ajouter").selectOption(id);
      await manual().getByRole("button", { name: "Ajouter", exact: true }).click();
    }
    await manual().getByRole("button", { name: `Monter ${fixture.name}`, exact: true }).press("Enter");
    expect(await ranked(manual())).toEqual(desired);
    await saved(manual(), "Enregistrer la sélection");

    // Reorder this collection only, using a touch-sized control at mobile width.
    await page.setViewportSize({ width: 390, height: 844 });
    const lift = order().getByRole("button", { name: `Monter ${frame.name}`, exact: true });
    const positions = await ranked(order());
    for (let step = positions.indexOf(frame.id); step > 0; step--) await lift.click();
    const list = await ranked(order());
    expect(list[0]).toBe(frame.id);
    await saved(order(), "Enregistrer l’ordre");
    await page.reload();
    expect(await ranked(manual())).toEqual(desired);
    expect(await ranked(order())).toEqual(list);
    await page.goto("/dashboard/catalogue/");
    expect(await page.locator(".deskCatalog h3").allTextContents()).toEqual(privateOrder);
    await page.goto(desk);

    await publicPage.goto("/");
    expect(await displayedSlugs(publicPage, homeCards)).toEqual([source.slug, fixture.slug, frame.slug]);
    await publicPage.goto("/ar/");
    expect(await displayedSlugs(publicPage, homeCards)).toEqual([source.slug, frame.slug]);
    await publicPage.goto("/tables-basses/");
    const sorted = await displayedSlugs(publicPage, publicCards);
    expect(sorted[0]).toBe(frame.slug);
    await write(late, { status: "publie" });
    await publicPage.reload();
    expect(await displayedSlugs(publicPage, publicCards)).toEqual([...sorted, late.slug]);

    await photo().getByLabel("Photo publique").selectOption(fixture.id + ":" + file);
    await saved(photo(), "Enregistrer la photo");
    await page.reload();
    await expect(photo().getByLabel("Photo publique")).toHaveValue(fixture.id + ":" + file);
    await publicPage.goto("/");
    expect(await currentPhoto(coffeeStage(publicPage))).toBe(file);
    const coffeeLink = publicPage.locator('.homeCollectionChoice[data-collection="coffee"]');
    const diningLink = publicPage.locator('.homeCollectionChoice[data-collection="dining"]');
    await expect(coffeeStage(publicPage)).toHaveCSS("opacity", "0");
    await coffeeLink.hover();
    await expect(coffeeStage(publicPage)).toHaveCSS("opacity", "1");
    await expect(publicPage.locator('.homeCollectionStagePhoto[data-collection="dining"]')).toHaveCSS("opacity", "0");
    await publicPage.mouse.move(0, 0);
    await diningLink.focus();
    await publicPage.keyboard.press("Tab");
    await expect(coffeeLink).toBeFocused();
    await expect(coffeeStage(publicPage)).toHaveCSS("opacity", "1");
    const phone = await mobile.newPage();
    await phone.goto("/");
    await phone.locator('.homeCollectionChoice[data-collection="coffee"]').tap();
    await expect(phone).toHaveURL(base + "/tables-basses/");

    await write(fixture, { config: { ...fixture.config, images: originalGallery } });
    await publicPage.reload();
    expect(await currentPhoto(coffeeStage(publicPage))).toBe(fallback);
    await write(fixture, {});
    await publicPage.reload();
    expect(await currentPhoto(coffeeStage(publicPage))).toBe(file);
    await write(fixture, { status: "retire" });
    await publicPage.reload();
    expect(await currentPhoto(coffeeStage(publicPage))).toBe(fallback);
    expect(await displayedSlugs(publicPage, homeCards)).toEqual([source.slug, frame.slug]);
    expect((await anon.request.get("/media/" + file)).status()).toBe(404);
    expect((await anon.request.get("/tables-basses/" + fixture.slug + "/")).status()).toBe(404);
    expect((await anon.request.get(desk, { maxRedirects: 0 })).status()).toBe(307);
    const forbidden = await client().from("catalogue_display").update({ model_ids: [] }).eq("slot", "home");
    expect(forbidden.error?.code).toBe("42501");
  } finally {
    await page.goto(desk);
    await manual().getByRole("radio", { name: "Automatique", exact: true }).check();
    await saved(manual(), "Enregistrer la sélection");
    const reset = order().getByRole("button", { name: "Rétablir l’ordre automatique" });
    if (await reset.count()) {
      await reset.click();
      await expect(order().getByRole("status")).toHaveText("Réglage enregistré.");
    }
    await photo().getByLabel("Photo publique").selectOption("");
    await saved(photo(), "Enregistrer la photo");
    for (const model of [fixture, late]) {
      const row = ok(await service.from("models").select("status").eq("id", model.id).maybeSingle());
      if (row?.status === "publie") await write(model, { status: "retire" });
    }
    const targets = ids.map((id) => "'" + id + "'::uuid").join(",");
    execFileSync("docker", ["exec", "-i", localContainer, "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres"], {
      input: "begin; delete from benzart.model_revisions where model_id in (" + targets +
        "); delete from public.models where id in (" + targets + "); commit;",
      stdio: ["pipe", "pipe", "pipe"],
    });
    if (uploaded) ok(await service.storage.from("catalogue").remove([file]));
    await Promise.all([anon.close(), mobile.close()]);
  }
});
