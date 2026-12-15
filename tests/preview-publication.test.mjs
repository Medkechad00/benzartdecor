import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { trustedRequestAddress } from "../lib/request-network.mjs";

const code = ts.transpileModule(readFileSync("lib/publication.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const module = { exports: {} };
new Function("module", "exports", code)(module, module.exports);
const { previewFixturesEnabled, publicModel } = module.exports;

test("Les fixtures restent confinées à la Preview noindex", () => {
  const preview = { VERCEL_ENV: "preview", SITE_LIVE: "false", BENZART_PREPROD_FIXTURES: "true" };
  assert.equal(previewFixturesEnabled(preview), true);
  for (const patch of [
    { VERCEL_ENV: "production" }, { SITE_LIVE: "true" },
    { BENZART_PREPROD_FIXTURES: "false" }, { VERCEL_ENV: undefined },
  ]) assert.equal(previewFixturesEnabled({ ...preview, ...patch }), false);
  const seeded = { id: "bd000000-0000-4000-8000-000000000001", slug: "recette-modele", status: "publie", config: { prices: [{ demo: true }] } };
  assert.equal(publicModel(seeded, false, true), false);
  const fixture = { ...seeded, id: "00000000-0000-4000-8000-000000000002" };
  assert.equal(publicModel(fixture, false, true), true);
  assert.equal(publicModel({ ...fixture, slug: "modele-reel" }, false, true), false);
  assert.equal(publicModel({ ...fixture, status: "brouillon" }, false, true), false);
  assert.equal(publicModel(fixture, false, false), false);
});

test("Les quotas ne font confiance qu'à l'en-tête Vercel valide", () => {
  const req = new Request("https://preview.example.test/", { headers: {
    "x-vercel-forwarded-for": "192.0.2.12, 192.0.2.13",
    "x-forwarded-for": "192.0.2.14",
    "cf-connecting-ip": "192.0.2.15",
  } });
  assert.equal(trustedRequestAddress(req, { VERCEL: "1" }), "192.0.2.12");
  assert.equal(trustedRequestAddress(req, {}), undefined);
  assert.equal(trustedRequestAddress(new Request(req, { headers: { "x-vercel-forwarded-for": "invalid" } }), { VERCEL: "1" }), undefined);
});
