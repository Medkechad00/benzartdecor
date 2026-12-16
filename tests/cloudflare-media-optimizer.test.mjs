import { test } from "node:test";
import assert from "node:assert/strict";
import { optimizePublicMedia, preferWebp } from "../cloudflare/media-optimizer.mjs";

test("Workers media optimizer: fresh anonymous source check and no shared cache", async () => {
  const request = new Request("https://recette.example.invalid/_next/image/?url=%2Fmedia%2Ffiction.webp&w=640&q=85", {
    headers: { cookie: "private-cookie", authorization: "Bearer private-token", accept: "image/avif,image/webp,*/*" },
  });
  let checked = 0;
  const env = { ASSETS: { fetch: () => assert.fail("Media must not bypass application") } };
  async function app(req, bindings) {
    if (new URL(req.url).pathname.startsWith("/media/")) {
      checked++; assert.equal(req.headers.get("cookie"), null); assert.equal(req.headers.get("authorization"), null);
      assert.equal(bindings, env);
      return new Response("pixels", { headers: { "Content-Type": "image/webp" } });
    }
    assert.equal(req.headers.get("accept"), "image/webp");
    return bindings.ASSETS.fetch(new URL("/media/fiction.webp", req.url));
  }
  const response = await optimizePublicMedia(request, env, {}, app);
  assert.equal(response.status, 200); assert.equal(await response.text(), "pixels"); assert.equal(checked, 1);
  assert.equal(response.headers.get("Cloudflare-CDN-Cache-Control"), "no-store");
});

test("Workers media optimizer: withdrawn/private media remain 404", async () => {
  const request = new Request("https://recette.example.invalid/_next/image/?url=%2Fmedia%2Fwithdrawn.webp&w=640&q=85");
  const env = { ASSETS: {} };
  const response = await optimizePublicMedia(request, env, {}, async (req, bindings) => {
    if (new URL(req.url).pathname.startsWith("/media/")) return new Response(null, { status: 404 });
    return bindings.ASSETS.fetch(new URL("/media/withdrawn.webp", req.url));
  });
  assert.equal(response.status, 404); assert.equal(response.headers.get("Cache-Control"), "private, no-store");
});

test("Workers media optimizer: no proxy for admin, signed or external sources", async () => {
  for (const source of ["/api/admin/media/?path=private", "https://other.example.invalid/media/x.webp", "//other.example.invalid/media/x.webp"]) {
    const request = new Request("https://recette.example.invalid/_next/image/?url=" + encodeURIComponent(source));
    assert.equal(await optimizePublicMedia(request, {}, {}, () => assert.fail("Must not dispatch")), null);
  }
});

test("Workers optimizer: WebP only for a supporting client; q=0 remains excluded", () => {
  for (const accept of ["image/jpeg", "image/avif,image/webp;q=0"]) {
    const request = new Request("https://recette.example.invalid/_next/image/", { headers: { accept } });
    assert.equal(preferWebp(request).headers.get("accept"), accept);
  }
  const request = new Request("https://recette.example.invalid/_next/image/", { headers: { accept: "image/avif,image/webp;q=0.8" } });
  assert.equal(preferWebp(request).headers.get("accept"), "image/webp");
});
