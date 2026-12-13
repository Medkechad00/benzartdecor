import { test } from "node:test";
import assert from "node:assert/strict";
import { platformRequest, privateResponse } from "../cloudflare/boundary.mjs";
import { trustedRequestAddress } from "../lib/request-network.mjs";

test("Workers: IP requires runtime metadata and a sanitized boundary", () => {
  const request = new Request("https://recette.example.invalid/api/estimation/", { headers: {
    "cf-connecting-ip": "192.0.2.10", "x-benzart-worker-ip": "192.0.2.99",
    "x-forwarded-for": "192.0.2.98", "forwarded": "for=192.0.2.97",
  } });
  const env = { BENZART_RUNTIME: "cloudflare" };
  assert.equal(trustedRequestAddress(platformRequest(request), env), undefined);
  Object.defineProperty(request, "cf", { value: { colo: "TEST" } });
  assert.equal(trustedRequestAddress(platformRequest(request), env), "192.0.2.10");
  assert.equal(trustedRequestAddress(platformRequest(request), {}), undefined);
  const invalid = new Request(request, { headers: { "cf-connecting-ip": "192.0.2.1, 192.0.2.2" } });
  Object.defineProperty(invalid, "cf", { value: {} });
  assert.equal(trustedRequestAddress(platformRequest(invalid), env), undefined);
});

test("Workers: private responses cannot enter a shared cache; Retry-After survives", () => {
  for (const path of ["/api/devis/", "/dashboard", "/dashboard/catalogue/"]) {
    const response = privateResponse(new Request("https://recette.example.invalid" + path),
      new Response("", { status: 429, headers: { "Retry-After": "25", "Cache-Control": "public" } }));
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    assert.equal(response.headers.get("Cloudflare-CDN-Cache-Control"), "no-store");
    assert.equal(response.headers.get("Retry-After"), "25");
  }
});
