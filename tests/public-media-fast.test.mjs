import { test } from "node:test";
import assert from "node:assert/strict";
import { fastPublicMedia, fastPublicAsset } from "../cloudflare/public-media-fast.mjs";

test("lightweight media: fresh anonymous authorization, withdrawal, private cache and bounded transforms", async () => {
  const original = globalThis.fetch; let visible = true, seeded = false, storageReads = 0, checks = 0, transform;
  const env = { SUPABASE_URL: "https://aaaaaaaaaaaaaaaaaaaa.supabase.co", BENZART_RECETTE_SUPABASE_REF: "aaaaaaaaaaaaaaaaaaaa", SITE_URL: "https://recipe.example.workers.dev", SITE_LIVE: "false", BENZART_DEPLOY_ENV: "recette", BENZART_PREPROD_FIXTURES: "true", SUPABASE_ANON_KEY: "anon-test", SUPABASE_SERVICE_ROLE_KEY: "service-test",
    IMAGES: { info: async () => ({ width: 1000, height: 800 }), input: () => ({ transform: t => { transform = t; return { output: async () => ({ response: () => new Response("encoded") }) }; } }) } };
  const manifest = { imageWidths: [640], assets: ["/public.webp"] };
  globalThis.fetch = async (url, init) => {
    assert.ok(!JSON.stringify(init).includes("caller-secret"));
    if (String(url).includes("/rpc/")) { checks++; assert.equal(init.headers.Authorization, "Bearer anon-test"); return Response.json({ models: visible ? [{ id: seeded ? "bd000000-0000-4000-8000-000000000001" : "public-id", demo: seeded }] : [], guide: false }); }
    storageReads++; assert.equal(init.cache, "no-store"); assert.equal(init.headers.Authorization, "Bearer service-test"); return new Response("pixels");
  };
  try {
    const get = path => new Request("https://recipe.example.workers.dev" + path, { headers: { Cookie: "caller-secret", Authorization: "caller-secret", Accept: "image/webp" } });
    let response = await fastPublicMedia(get("/media/file.webp"), env, manifest); assert.equal(response.status, 200); assert.equal(await response.text(), "pixels"); assert.match(response.headers.get("cache-control"), /private, no-store/);
    response = await fastPublicMedia(get("/_next/image/?url=%2Fmedia%2Ffile.webp&w=640&q=75"), env, manifest); assert.equal(response.status, 200); assert.equal(await response.text(), "encoded"); assert.equal(transform.width, 640);
    visible = false;
    for (const path of ["/media/file.webp", "/media/file.webp?mobile=720", "/_next/image/?url=%2Fmedia%2Ffile.webp&w=640&q=75"]) assert.equal((await fastPublicMedia(get(path), env, manifest)).status, 404);
    assert.equal(storageReads, 2); assert.equal(checks, 5);
    visible = true; seeded = true;
    assert.equal((await fastPublicMedia(get("/media/file.webp"), { ...env, BENZART_PREPROD_FIXTURES: "false" }, manifest)).status, 404);
    assert.equal((await fastPublicMedia(get("/media/file.webp"), { ...env, SUPABASE_URL: "http://127.0.0.1:59021", SITE_URL: "http://127.0.0.1:8787", BENZART_PREPROD_FIXTURES: "false" }, manifest)).status, 200);
    for (const path of ["/_next/image/?url=%2Fapi%2Fadmin%2Fmedia%2F&w=640&q=75", "/_next/image/?url=https%3A%2F%2Felsewhere.test%2Fx.webp&w=640&q=75", "/media/file.webp?mobile=9999"]) assert.ok([400, 404].includes((await fastPublicMedia(get(path), env, manifest)).status));
    globalThis.fetch = async () => new Response(null, { status: 500 }); assert.equal((await fastPublicMedia(get("/media/file.webp"), env, manifest)).status, 503);
    assert.equal(await fastPublicMedia(get("/api/admin/media/"), env, manifest), null);
    const asset = await fastPublicAsset(get("/public.webp"), { ASSETS: { fetch: async req => { assert.equal(req.headers.get("cookie"), null); return new Response("public", { headers: { "Cache-Control": "public" } }); } } }, manifest); assert.equal(asset.headers.get("cache-control"), "private, no-store");
  } finally { globalThis.fetch = original; }
});
