import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function load(file, dependencies) {
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", code)(id => {
    assert.ok(id in dependencies, id);
    return dependencies[id];
  }, module, module.exports);
  return module.exports;
}

test("Médias : retirer la publication bloque aussi un fichier et un recadrage déjà en cache", async () => {
  let published = true, downloads = 0, crops = 0;
  const cache = new Map();
  const { GET } = load("app/media/[path]/route.ts", {
    "@/lib/db": { componentReview: true, service: fresh => {
      assert.equal(fresh, true);
      return { storage: { from: () => ({ download: async () => {
        downloads++;
        // Model a Storage CDN that keeps returning an earlier authorized object.
        return { data: new Blob(["cached bytes"]), error: null };
      } }) } };
    } },
    "@/lib/product-photo": { homeHeroPhotoWidths: [360], mobilePhotoWidths: [720] },
    "next/cache": { unstable_cache: fn => async (...args) => {
      const key = JSON.stringify(args);
      if (!cache.has(key)) cache.set(key, await fn(...args));
      return cache.get(key);
    } },
    "@/lib/image-reencode": { cropPublicPhoto: async () => { crops++; return Buffer.from("crop"); } },
    "@/lib/public-media": { catalogueMediaVisible: async () => published },
    "@/lib/http": { noStore: { "Cache-Control": "private, no-store" } },
  });
  const request = suffix => GET(new Request("https://example.test/media/photo.webp" + suffix), {
    params: Promise.resolve({ path: "photo.webp" }),
  });
  for (const query of ["", "?mobile=720", "?hero=360"]) {
    const r = await request(query);
    assert.equal(r.status, 200);
    assert.match(r.headers.get("cache-control"), /private, no-store/);
  }
  assert.equal(cache.size, 1);
  const before = { downloads, crops };
  published = false;
  for (const query of ["", "?mobile=720", "?hero=360"]) {
    const r = await request(query);
    assert.equal(r.status, 404);
    assert.match(r.headers.get("cache-control"), /no-store/);
  }
  assert.deepEqual({ downloads, crops }, before, "no file or crop cache read after withdrawal");
});

test("Médias : seules les projections publiées courantes autorisent le proxy", async () => {
  let models = [], guide = null, failure = null;
  const queried = [];
  const { catalogueMediaVisible } = load("lib/public-media.ts", {
    "server-only": {},
    "./db": { review: false, db: (token, fresh) => {
      assert.equal(token, undefined); assert.equal(fresh, true);
      return { from: table => {
        queried.push(table);
        const q = { select: () => q, eq: () => q, or: () => q, limit: () => q,
          contains: async (column, value) => {
            assert.equal(column, "config->images");
            assert.deepEqual(JSON.parse(value), [{ path: "photo.webp" }]);
            return { data: models, error: failure };
          },
          maybeSingle: async () => ({ data: guide, error: failure }) };
        return q;
      } };
    } },
    "./publication": { publicModel: m => !m.config.demo },
  });
  assert.equal(await catalogueMediaVisible("photo.webp"), false);
  assert.deepEqual(queried, ["models", "published_guides"]);
  guide = { id: "published-guide" };
  assert.equal(await catalogueMediaVisible("photo.webp"), true);
  guide = null; models = [{ config: { demo: true } }];
  assert.equal(await catalogueMediaVisible("photo.webp"), false);
  models = [{ config: {} }];
  assert.equal(await catalogueMediaVisible("photo.webp"), true);
  failure = new Error("database unavailable");
  await assert.rejects(catalogueMediaVisible("photo.webp"), /database unavailable/);
});
