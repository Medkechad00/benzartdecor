import { test } from "node:test";
import assert from "node:assert/strict";
import { trustedRequestAddress } from "../lib/request-network.mjs";

test("Quotas : identité réseau Netlify et Vercel, sans confiance aux en-têtes hors plateforme", () => {
  const request = new Request("http://127.0.0.1:3064/", { headers: {
    "x-nf-client-connection-ip": "192.0.2.11",
    "x-vercel-forwarded-for": "192.0.2.12, 192.0.2.13",
    "x-forwarded-for": "192.0.2.14",
  } });
  assert.equal(trustedRequestAddress(request, { NETLIFY: "true" }), "192.0.2.11");
  assert.equal(trustedRequestAddress(request, { SITE_ID: "00000000-0000-4000-8000-000000000001", SITE_NAME: "recette", URL: "https://recette.netlify.app" }), "192.0.2.11");
  assert.equal(trustedRequestAddress(request, { SITE_ID: "invalide", SITE_NAME: "recette", URL: "https://recette.netlify.app" }), undefined);
  assert.equal(trustedRequestAddress(request, { VERCEL: "1" }), "192.0.2.12");
  assert.equal(trustedRequestAddress(request, {}), undefined);
  for (const value of ["indisponible", "192.0.2.11, 192.0.2.12", ""]) {
    assert.equal(trustedRequestAddress(new Request(request.url, { headers: { "x-nf-client-connection-ip": value } }), { NETLIFY: "true" }), undefined);
  }
  assert.equal(trustedRequestAddress(new Request(request.url, { headers: { "x-nf-client-connection-ip": "2001:db8::1" } }), { NETLIFY: "true" }), "2001:db8::1");
});
