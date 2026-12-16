import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { base, client, loginAs, ok, service, localContainer } from "../local.mjs";

test("Stockage catalogue · trois envois, ordre, brouillon privé et retrait", async ({ page, context, request }) => {
  const { token } = await loginAs("mohamed");
  await context.addCookies([{ name: "bd-access", value: token, url: base }]);
  const id = randomUUID();
  const slug = "recette-photos-" + id;
  const model = {
    id, slug, status: "brouillon", version: 0, category: "tables-a-manger",
    name: "Recette locale · trois photos",
    config: {
      wood: "Noyer", shape: "rectangulaire", description: "Fiche locale isolée pour le test du stockage.",
      reference: {}, finish: "Résine transparente", finishes: ["Résine transparente"],
      images: [], prices: [], related: [], duo: null,
    },
  };
  const created = await request.post(base + "/api/admin/modele/", {
    headers: { Origin: base, Cookie: "bd-access=" + token }, data: model,
  });
  expect(created.status(), await created.text()).toBe(200);
  const editor = "/dashboard/catalogue/" + id + "/";
  const permalink = "/tables-a-manger/" + slug + "/";
  const uploaded = [];
  const save = async () => {
    await page.getByRole("button", { name: "Enregistrer le modèle" }).click();
    await expect(page).toHaveURL(base + "/dashboard/catalogue/");
  };
  const read = () => service.from("models").select("status,config").eq("id", id).single().then(ok);
  async function verifyPrivate(path) {
    const storage = await client().storage.from("catalogue").download(path);
    expect(storage.error).toBeTruthy();
    expect([400, 401, 403, 404]).toContain((await request.get(process.env.SUPABASE_URL + "/storage/v1/object/public/catalogue/" + path)).status());
    expect((await request.get(base + "/media/" + path)).status()).toBe(404);
    expect((await request.get(base + "/api/admin/media/?path=" + path)).status()).toBe(401);
  }
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(editor);
    for (const file of ["rive-transparente.webp", "rive-detail.webp", "rive-face.webp"]) {
      const result = page.waitForResponse(r => new URL(r.url()).pathname === "/api/admin/photo/valider/" && r.request().method() === "POST");
      await page.getByLabel("Ajouter une photo").setInputFiles("supabase/demo/photos/" + file);
      const response = await result;
      expect(response.status()).toBe(200);
      const { path } = await response.json();
      uploaded.push(path);
      await expect(page.locator(".editPhoto")).toHaveCount(uploaded.length);
      await page.locator(".editPhoto").last().getByLabel("Texte alternatif").fill("Photo de recette " + uploaded.length);
    }
    await page.locator(".editPhoto").nth(1).getByRole("button", { name: "Monter" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".editPhoto").first()).toBeFocused();
    await page.locator(".editPhoto").nth(2).getByRole("button", { name: "Mettre en couverture" }).click();
    await expect(page.locator(".editPhoto").first()).toContainText("Couverture");
    await page.locator(".editPhoto").nth(2).getByRole("button", { name: "Monter" }).click();
    const ordered = [uploaded[2], uploaded[0], uploaded[1]];
    await save();
    await page.goto(editor);
    await page.reload();
    expect(await page.locator(".editPhoto img").evaluateAll(images => images.map(image => new URL(image.src).searchParams.get("path")))).toEqual(ordered);
    await expect(page.locator(".editPhoto").first().getByLabel("Texte alternatif")).toHaveValue("Photo de recette 3");
    expect((await read()).config.images.map(photo => photo.path)).toEqual(ordered);
    for (const path of ordered) await verifyPrivate(path);
    expect((await request.get(base + permalink)).status()).toBe(404);
    expect((await context.request.get(base + "/api/admin/media/?path=" + ordered[0])).status()).toBe(200);

    await page.getByLabel("Longueur (cm)", { exact: true }).fill("210");
    await page.getByLabel("Largeur (cm)", { exact: true }).fill("95");
    await page.getByLabel("Hauteur (cm)", { exact: true }).fill("75");
    await page.getByLabel("Visibilité").selectOption("publie");
    await save();
    expect((await request.get(base + permalink)).status()).toBe(200);
    expect((await request.get(base + "/media/" + ordered[0])).status()).toBe(200);
    expect(await (await request.get(base + "/sitemap.xml")).text()).toContain(permalink);

    await page.goto(editor);
    await page.getByLabel("Visibilité").selectOption("retire");
    await save();
    expect((await request.get(base + permalink)).status()).toBe(404);
    expect(await (await request.get(base + "/sitemap.xml")).text()).not.toContain(permalink);
    for (const path of ordered) await verifyPrivate(path);
    const rive = ok(await service.from("models").select("status").in("slug", ["rive-transparente-brouillon", "rive-transparente-preparation"]).eq("status", "brouillon").limit(1).single());
    expect(rive.status).toBe("brouillon");
    console.log("3 photos réencodées via le dashboard, ordre 3/1/2 persistant, accès anonyme refusé au brouillon et après retrait.");
  } finally {
    execFileSync("docker", ["exec", "-i", localContainer, "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres"], {
      input: "begin; delete from benzart.model_revisions where model_id='" + id + "'; delete from public.models where id='" + id + "'; commit;",
      stdio: ["pipe", "pipe", "pipe"],
    });
    if (uploaded.length) ok(await service.storage.from("catalogue").remove(uploaded));
  }
});
