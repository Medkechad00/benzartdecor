import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { base, client, service, ok } from "./local.mjs";

test("Photo de guide : lecture serveur seulement, retrait immédiat sans dépendre du cache Storage", async () => {
  const id = randomUUID(), path = id + ".webp";
  const example = ok(await service.from("guide_translations").select("published")
    .eq("language", "fr").not("published", "is", null).limit(1).single()).published;
  const content = { ...example, photo: { path, alt: "Photo fictive de recette", focus: "50% 50%" } };
  try {
    ok(await service.storage.from("catalogue").upload(path,
      fs.readFileSync("supabase/demo/photos/ronde-fumee.webp"), { contentType: "image/webp" }));
    ok(await service.from("guides").insert({ id }));
    ok(await service.from("guide_translations").insert({
      guide_id: id, language: "fr", slug: "recette-photo-" + id, draft: content,
    }));
    const request = suffix => fetch(base + "/media/" + path + suffix);
    assert.equal((await request("")).status, 404, "a draft guide grants no read");
    ok(await service.from("guide_translations").update({ published: content, slug_locked: true }).eq("guide_id", id));
    for (const suffix of ["", "?mobile=720"]) {
      const response = await request(suffix);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("cache-control"), /private, no-store/);
      await response.body?.cancel();
    }
    assert.ok((await client().storage.from("catalogue").download(path)).error);
    ok(await service.from("guide_translations").update({ published: null }).eq("guide_id", id));
    for (const suffix of ["", "?mobile=720"]) assert.equal((await request(suffix)).status, 404);
  } finally {
    ok(await service.from("guides").delete().eq("id", id));
    ok(await service.storage.from("catalogue").remove([path]));
  }
});
