import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { loginAs, ok, service } from "./local.mjs";
import { models } from "../supabase/demo/catalogue.mjs";

// Le build simule la production. local.mjs borne les écritures à la base de recette.
export async function verifyLiveStory(origin) {
  assert.equal(origin, "http://127.0.0.1:3105");
  const model = models.find((m) => m.slug === "rive-transparente");
  const id = randomUUID();
  const photo = randomUUID();
  const path = id + "/" + photo + ".webp";
  const photoUrl = origin + "/photos-clients/" + id + "/" + photo + "/";
  const { token } = await loginAs("mohamed");
  const bucket = service.storage.from("temoignages");
  const story = {
    id,
    version: 0,
    model_id: model.id,
    language: "fr",
    original: "Texte réservé à la recette locale " + id,
    photos: [photo],
    translations: {},
    first_name: "",
    city: "",
    dimensions: "",
    consent: true,
    published: false,
  };
  async function save(published) {
    const r = await fetch(origin + "/api/admin/temoignage/", {
      method: "POST",
      headers: {
        origin,
        "content-type": "application/json",
        cookie: "bd-access=" + token,
      },
      body: JSON.stringify({ ...story, published }),
    });
    assert.equal(r.status, 200);
    story.version = (await r.json()).version;
  }
  async function check(published) {
    for (const home of ["/", "/en/", "/ar/"]) {
      const html = await (await fetch(origin + home)).text();
      const section = html.match(
        /<section id="chez-nos-clients"[^>]*>([\s\S]*?)<\/section>/,
      )?.[1];
      if (published) {
        assert.ok(section?.includes(story.original));
        assert.ok(section.includes(model.name));
        assert.ok(!section.includes(model.slug));
        assert.ok(!section.includes("previewLabel"));
      } else {
        assert.ok(!section);
        assert.match(
          html,
          /<\/ol><\/section><section class="wrap section guideShelf"/,
        );
      }
    }
    assert.equal((await fetch(photoUrl)).status, published ? 200 : 404);
    assert.equal(
      (await (await fetch(origin + "/sitemap.xml")).text()).includes(id),
      published,
    );
  }
  const bytes = await readFile(
    "supabase/demo/photos/" + model.config.images[0].path,
  );
  ok(await bucket.upload(path, bytes, { contentType: "image/webp" }));
  try {
    await save(false);
    await check(false);
    await save(true);
    await check(true);
    await save(false);
    await check(false);
    console.log(
      "Témoignage · brouillon, publication et retrait vérifiés en FR/EN/AR. Nom du modèle sans lien lorsque sa fiche est masquée.",
    );
  } finally {
    ok(await service.from("client_stories").delete().eq("id", id));
    ok(await bucket.remove([path]));
  }
}
