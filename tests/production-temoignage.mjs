import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import { loginAs, ok, service } from "./local.mjs";

// Le build simule la production. local.mjs borne les écritures à la base de recette.
export async function verifyLiveStory(origin) {
  assert.equal(origin, "http://127.0.0.1:3105");
  const model = ok(await service.from("models").select("id,name,slug,category,config").eq("slug", "rive-transparente").eq("status", "publie").single());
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
    // Storage authorization must change immediately. HTML regeneration from an API
    // route is checked separately with a bounded convergence window.
    assert.equal((await fetch(photoUrl)).status, published ? 200 : 404);
    async function settled(path, matches) {
      const deadline = Date.now() + 2000;
      do {
        const response = await fetch(origin + path);
        assert.equal(response.status, 200);
        const html = await response.text();
        if (matches(html)) return html;
        await pause(100);
      } while (Date.now() < deadline);
      assert.fail("Invalidation HTML non convergée en 2 s : " + path);
    }
    for (const home of ["/", "/en/", "/ar/"]) {
      const html = await settled(home, html => {
        const present = html.includes('<section id="chez-nos-clients"');
        return published ? present && html.includes(story.original) : !present;
      });
      const section = html.match(
        /<section id="chez-nos-clients"[^>]*>([\s\S]*?)<\/section>/,
      )?.[1];
      if (published) {
        assert.ok(section?.includes(story.original));
        assert.ok(section.includes(model.name));
        assert.ok(section.includes(model.slug), "Le lien vers la publication commerciale reste présent");
        assert.ok(!section.includes("previewLabel"));
      } else {
        assert.ok(!section);
        assert.match(html, /class="wrap section homeGuides"/);
      }
    }
    await settled("/sitemap.xml", html => html.includes(id) === published);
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
      "Témoignage · brouillon, publication et retrait vérifiés en FR/EN/AR ; lien commercial conservé.",
    );
  } finally {
    const current = ok(await service.from("client_stories").select("version").eq("id", id).maybeSingle());
    if (current) { story.version = current.version; await save(false); }
    ok(await service.from("client_stories").delete().eq("id", id));
    ok(await bucket.remove([path]));
  }
}
