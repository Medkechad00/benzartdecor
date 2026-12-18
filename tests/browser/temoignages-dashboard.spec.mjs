import { test, expect } from "@playwright/test";
// JS-abort hydration checks need requests to reach Playwright routing directly.
// The network-only service worker is covered in atelier-v1.spec.mjs.
test.use({ serviceWorkers: 'block' });
import { randomUUID } from "node:crypto";
import { api, base, client, loginAs, ok, service } from "../local.mjs";

test("Témoignage · publication, photos privées, capacités et éditions concurrentes", async ({
  page,
  context,
  browser,
}) => {
  test.setTimeout(360000);
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(test.info().project.use.navigationTimeout ?? 20000);
  const mohamed = await loginAs("mohamed"),
    mehdi = await loginAs("mehdi"),
    visitor = await loginAs("visiteur");
  await context.addCookies([
    { name: "bd-access", value: mohamed.token, url: base },
  ]);
  const guest = await browser.newContext({ baseURL: base }),
    home = await guest.newPage();
  const model = ok(await service.from("models").select("id,config").eq("slug", "rive-transparente").eq("status", "publie").single());
  const files = model.config.images.map(
    (p) => "supabase/demo/photos/" + p.path,
  );
  const original = "Texte original de recette " + randomUUID();
  const editor = page.locator(".storyEditor"),
    counter = editor.locator("legend span");
  const publicCard = home.locator(".completedStory");
  const save = async (label) => {
    await expect(editor.locator("fieldset").first()).toBeEnabled();
    const response = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/admin/temoignage/") &&
        r.request().method() === "POST",
    );
    await editor.getByRole("button", { name: label, exact: true }).click();
    const r = await response;
    expect(await r.json()).toHaveProperty("version");
    expect(r.status()).toBe(200);
    await expect(editor.locator("fieldset").first()).toBeEnabled();
  };
  let id;
  const row = async () =>
    ok(await service.from("client_stories").select("*").eq("id", id).single());
  const submit = (s, token = mohamed.token) =>
    api("admin/temoignage", s, token);
  const url = (p) => "/photos-clients/" + id + "/" + p + "/";
  const upload = async (f) =>
    editor.getByLabel("Ajouter des photos").setInputFiles(f);
  const publish = async () => {
    await editor.getByRole("checkbox").check();
    await save("Publier le témoignage");
  };
  try {
    await page.goto("/dashboard/temoignages/");
    await page.getByRole("link", { name: "Créer un brouillon" }).click();
    const scripts = /\/_next\/static\/.*\.js(?:\?|$)/;
    await page.route(scripts, (route) => route.abort());
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(editor.getByLabel("Témoignage original")).toBeDisabled();
    await expect(editor.getByRole("button", { name: "Enregistrer le brouillon", exact: true })).toBeDisabled();
    await expect(editor.getByRole("button", { name: "Publier le témoignage", exact: true })).toBeDisabled();
    await page.unroute(scripts);
    await page.reload();
    await save("Enregistrer le brouillon");
    await expect(page).toHaveURL(/temoignages\/[0-9a-f-]{36}\/$/);
    id = new URL(page.url()).pathname.split("/").at(-2);
    await editor
      .getByRole("combobox", { name: "Modèle", exact: true })
      .selectOption(model.id);
    await editor.getByLabel("Témoignage original").fill(original);
    await editor
      .getByLabel(/Traduction · English/)
      .fill("English translation for the local test.");
    await upload(files[0]);
    await expect(counter).toHaveText("1/3");
    await save("Enregistrer le brouillon");
    let saved = await row();
    const first = saved.photos[0];
    expect(saved.published).toBe(false);
    for (const actor of [client(), visitor.db])
      expect(
        ok(await actor.from("client_stories").select("id").eq("id", id)),
      ).toHaveLength(0);
    expect((await submit(saved, visitor.token)).status).toBe(403);
    expect((await guest.request.get(url(first))).status()).toBe(404);
    const privatePhoto =
      "/api/admin/temoignage-photo/?id=" + id + "&photo=" + first;
    expect(
      (
        await guest.request.get(privatePhoto, {
          headers: { Cookie: "bd-access=" + visitor.token },
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await guest.request.get(
          "/api/admin/temoignage-photo/?id=" + id + "&photo=" + first,
        )
      ).status(),
    ).toBe(401);
    expect(
      (
        await page.request.get(
          "/api/admin/temoignage-photo/?id=" + id + "&photo=" + first,
        )
      ).status(),
    ).toBe(200);
    expect(
      (
        await client()
          .storage.from("temoignages")
          .download(id + "/" + first + ".webp")
      ).error,
    ).toBeTruthy();
    for (const change of [
      { consent: false },
      { original: "" },
      { original: " \n\t " },
      { photos: [] },
      { model_id: null },
    ]) {
      expect(
        (await submit({ ...saved, published: true, consent: true, ...change }))
          .status,
      ).toBe(400);
    }
    await publish();
    await home.goto("/en/completed-projects/" + id + "/");
    await expect(publicCard.locator("blockquote")).toHaveText(
      "English translation for the local test.",
    );
    await expect(publicCard.locator("blockquote")).toHaveAttribute("lang", "en");
    await publicCard.locator("summary").click();
    await expect(publicCard.locator("details p")).toHaveText(original);
    await expect(publicCard.locator(".storyThumbs")).toHaveCount(0);
    expect((await guest.request.get(url(first))).status()).toBe(200);
    await expect(
      publicCard.getByRole("link", { name: /View the model/ }),
    ).toHaveAttribute("href", "/en/dining-tables/rive-transparente/");
    await home.goto("/ar/injazat/" + id + "/");
    await expect(home.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(home.locator("blockquote[lang=fr]")).toHaveText(original);
    await upload(files[1]);
    await publish();
    saved = await row();
    const two = saved.photos;
    await home.goto("/realisations/" + id + "/");
    await expect(publicCard.locator(".storyThumbs button")).toHaveCount(2);
    await publicCard.locator(".storyThumbs button").last().click();
    await expect(publicCard.locator(".storyCover")).toHaveAttribute(
      "src",
      url(two[1]),
    );
    await upload([files[0], files[2]]);
    await expect(editor.getByRole("alert")).toContainText("Il reste une place");
    await expect(counter).toHaveText("2/3");
    const overflow = await submit({
      ...saved,
      photos: [...two, randomUUID(), randomUUID()],
    });
    expect(overflow.status).toBe(400);
    expect((await overflow.json()).error).toContain("Il reste une place");
    expect((await row()).photos).toEqual(two);
    await upload(files[2]);
    await publish();
    saved = await row();
    const three = saved.photos;
    await expect(counter).toHaveText("3/3");
    await expect(editor.getByLabel("Ajouter des photos")).toBeDisabled();
    const fourth = await submit({ ...saved, photos: [...three, randomUUID()] });
    expect(fourth.status).toBe(400);
    expect((await row()).photos).toEqual(three);
    await editor.getByLabel("Remplacer la photo 1").setInputFiles(files[2]);
    await publish();
    saved = await row();
    const replacement = saved.photos[0];
    expect(replacement).not.toBe(first);
    expect(saved.photos.slice(1)).toEqual(three.slice(1));
    expect((await guest.request.get(url(first))).status()).toBe(404);
    await editor
      .locator("li")
      .nth(1)
      .getByRole("button", { name: "Avancer" })
      .click();
    await publish();
    saved = await row();
    expect(saved.photos).toEqual([three[1], replacement, three[2]]);
    await home.goto("/realisations/" + id + "/");
    await expect(publicCard.locator(".storyCover")).toHaveAttribute(
      "src",
      url(three[1]),
    );
    await editor
      .locator("li")
      .last()
      .getByRole("button", { name: "Supprimer" })
      .click();
    await save("Repasser en brouillon");
    saved = await row();
    expect(saved.photos).toHaveLength(2);
    expect((await guest.request.get(url(three[1]))).status()).toBe(404);
    const race = await Promise.all([
      submit({ ...saved, photos: [...saved.photos, first] }),
      submit({ ...saved, photos: [...saved.photos, three[2]] }, mehdi.token),
    ]);
    expect(race.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await row()).photos).toHaveLength(3);
    expect(
      (await guest.request.get("/realisations/" + id + "/")).status(),
    ).toBe(404);
  } finally {
    if (id) {
      const current = await row();
      if (current.published)
        expect((await submit({ ...current, published: false })).status).toBe(
          200,
        );
      const objects = ok(await service.storage.from("temoignages").list(id));
      if (objects.length)
        ok(
          await service.storage
            .from("temoignages")
            .remove(objects.map((p) => id + "/" + p.name)),
        );
      ok(await service.from("client_stories").delete().eq("id", id));
    }
    await guest.close();
  }
});
