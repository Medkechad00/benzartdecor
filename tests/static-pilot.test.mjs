import { test } from "node:test";
import assert from "node:assert/strict";
import { staticPilot } from "../cloudflare/static-pilot.mjs";

test("pilot serves immutable build bytes, including authenticated HTML and RSC, without Next", async () => {
  const calls = [];
  const env = { ASSETS: { fetch: async request => { calls.push(new URL(request.url).pathname); return new Response("snapshot"); } } };
  const manifest = { sha: "test-build", headers: [["X-Robots-Tag", "noindex, nofollow"]], pages: {
    "/pilot/": { status: 200, html: { path: "/snapshot.html", sha256: "html-hash" }, rsc: { path: "/snapshot.rsc", sha256: "rsc-hash" } },
    "/withdrawn/": { status: 404 },
  } };
  for (const headers of [{}, { Cookie: "bd-access=fake" }, { RSC: "1" }]) {
    const response = await staticPilot(new Request("https://example.test/pilot/?_rsc=1", { headers }), env, manifest);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "snapshot");
    assert.equal(response.headers.get("x-benzart-render"), "static-asset");
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(response.headers.get("cloudflare-cdn-cache-control"), "no-store");
  }
  assert.deepEqual(calls, ["/snapshot.html", "/snapshot.html", "/snapshot.rsc"]);
  const missing = await staticPilot(new Request("https://example.test/withdrawn/"), env, manifest);
  assert.equal(missing.status, 404);
  assert.equal(calls.length, 3);
  for (const path of ["/dashboard/", "/api/estimation/", "/media/private.webp", "/other-model/"]) {
    assert.equal(await staticPilot(new Request("https://example.test" + path), env, manifest), null);
  }
  assert.equal(await staticPilot(new Request("https://example.test/pilot/", { method: "POST" }), env, manifest), null);
  assert.equal((await staticPilot(new Request("https://example.test/pilot/"), { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } }, manifest)).status, 503);
});
