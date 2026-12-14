import { test, after } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { models } from "../supabase/demo/catalogue.mjs";
import { prepareFlowWorker } from "../scripts/prepare-flow-worker.mjs";
import fs from "node:fs";
const base = "https://flow-test.workers.dev", ref = "aaaaaaaaaaaaaaaaaaaa";
const env = { SITE_URL: base, SITE_LIVE: "false", BENZART_RUNTIME: "cloudflare", BENZART_DEPLOY_ENV: "recette", BENZART_PREPROD_FIXTURES: "true", BENZART_RECETTE_SUPABASE_REF: ref, SUPABASE_URL: "https://" + ref + ".supabase.co", SUPABASE_ANON_KEY: "fictional-anon", INTAKE_JWT: "fictional-intake", SELECTION_SECRET: "fixture-" + "x".repeat(32) };
Object.assign(process.env, env);
await prepareFlowWorker();
await build({ entryPoints: ["lib/domain.ts"], outfile: ".local/cloudflare/flow-slice/domain-test.mjs", bundle: true, format: "esm", platform: "node", target: "es2022" });
const { estimate } = await import("../.local/cloudflare/flow-slice/domain-test.mjs");
const { fetchFlow } = await import("../.open-next/flow-worker.mjs?test=" + Date.now());
const { fetchFlow: fetchGet } = await import("../.open-next/flow-get.mjs?test=" + Date.now());
const originalFetch = globalThis.fetch;
after(() => { globalThis.fetch = originalFetch; });
const m = { ...structuredClone(models.find(m => m.slug === "ronde-fumee")), status: "publie", version: 7 };
const selection = { id: m.id, dims: m.config.reference, finish: m.config.finish, duo: false };
const locales = { fr: "Fictif", en: "Fictional", ar: "اختبار" };
let role = true, user = true, published = true, quota = 0, conflict = false, saved, calls = [], submission, prior = false, redirect = false;
globalThis.fetch = async (input, init) => {
  const url = new URL(input); assert.equal(url.origin, env.SUPABASE_URL);
  assert.equal(init.headers.apikey, env.SUPABASE_ANON_KEY); assert.notEqual(init.headers.Authorization, "Bearer service-role");
  assert.equal(init.redirect, "manual");
  if (redirect) return new Response(null, { status: 307, headers: { Location: "https://attacker.example" } });
  calls.push(url.pathname);
  let data;
  if (url.pathname === "/auth/v1/user") return Response.json(user ? { id: "fictional-admin" } : { message: "Expired" }, { status: user ? 200 : 401 });
  if (url.pathname.endsWith("/rpc/is_admin")) data = role;
  else if (url.pathname.endsWith("/rpc/submission_result")) data = prior ? "BD-00000000000001" : null;
  else if (url.pathname.endsWith("/rpc/submit_inquiry")) { submission = JSON.parse(init.body); data = "BD-00000000000001"; }
  else if (url.pathname.endsWith("/rpc/take_request_quota")) data = quota;
  else if (url.pathname.endsWith("/models")) data = published ? [m] : [];
  else if (url.pathname.endsWith("/inquiries")) data = [{ id: "00000000-0000-4000-8000-000000000001", snapshot: estimate(m, selection, false), language: "ar" }];
  else if (url.pathname.endsWith("/inquiry_quote_versions") || url.pathname.endsWith("/inquiry_quote_drafts")) data = [];
  else if (url.pathname.endsWith("/site_settings")) data = [{ email: "atelier@example.test" }];
  else if (url.pathname.endsWith("/published_order_content")) data = [{ payload: { weeksMin: 4, weeksMax: 5, timingStart: locales, depositPercent: 50, estimateLabel: locales, quoteFees: locales } }];
  else if (url.pathname.endsWith("/rpc/save_inquiry_quote")) { saved = JSON.parse(init.body); return conflict ? Response.json({ code: "40001" }, { status: 409 }) : Response.json([{ revision: 6, finalized_number: 1 }]); }
  else throw Error("Unexpected provider operation: " + url.pathname);
  return Response.json(data);
};
const path = "/dashboard/demandes/BD-00000000000001/devis/";
const request = (path, payload, token = "valid") => new Request(base + path, { method: payload === undefined ? "GET" : "POST", headers: { Origin: base, ...(token ? { Cookie: "bd-access=" + token } : {}), ...(payload === undefined ? {} : { "Content-Type": "application/json" }) }, ...(payload === undefined ? {} : { body: JSON.stringify(payload) }) });
const invoke = req => (req.method === "GET" ? fetchGet : fetchFlow)(req, env, { assets: [], sha: "0".repeat(40) });

test("GET import graph excludes price/intake/mutation code and signing crypto", () => {
  const { get } = JSON.parse(fs.readFileSync(".local/cloudflare/flow-imports.json", "utf8"));
  assert.ok(Object.keys(get.inputs).every(p => !/(?:lib\/(?:domain|intake|quote-paper|http)\.ts|devis\/actions\.ts)$/.test(p.replaceAll("\\", "/"))));
  assert.ok(Object.values(get.outputs).every(o => !o.imports.some(i => i.path === "node:crypto")));
});

test("light estimation uses original pricing and live availability, quota and origin checks", async () => {
  let response = await invoke(request("/api/estimation/", selection, null)); assert.equal(response.status, 200);
  const quote = await response.json(); assert.deepEqual(quote.snapshot, estimate(m, selection, false)); assert.ok(quote.token.includes("."));
  published = false; response = await invoke(request("/api/estimation/", selection)); assert.equal(response.status, 409); published = true;
  quota = 9; response = await invoke(request("/api/estimation/", selection)); assert.equal(response.status, 429); assert.equal(response.headers.get("retry-after"), "9"); quota = 0;
  const bad = request("/api/estimation/", selection); bad.headers.set("Origin", "https://attacker.example"); assert.equal((await invoke(bad)).status, 403);
  redirect = true; assert.equal((await invoke(request("/api/estimation/", selection))).status, 503); redirect = false;
});

test("light private opening checks fresh user and active admin before RLS reads", async () => {
  calls = []; assert.equal((await invoke(request(path, undefined, null))).status, 401); assert.equal(calls.length, 0);
  user = false; assert.equal((await invoke(request(path))).status, 401); user = true;
  role = false; calls = []; assert.equal((await invoke(request(path))).status, 403); assert.ok(!calls.some(c => c.endsWith("/inquiries"))); role = true;
  calls = []; const response = await invoke(request(path)); assert.equal(response.status, 200); assert.match(response.headers.get("cache-control"), /private, no-store/);
  assert.ok(calls.includes("/auth/v1/user") && calls.includes("/rest/v1/rpc/is_admin"));
  const html = await response.text(); assert.match(html, /flow-state/); assert.match(html, /editor-0{40}\.js/);
});

test("light intake reuses sealed estimate, photo owner and idempotent submission RPC", async () => {
  const q = await (await invoke(request("/api/estimation/", selection))).json();
  const input = { key: "00000000-0000-4000-8000-000000000002", channel: "catalogue", phone: "+12025550129", note: "Fictif", language: "ar", source: "direct", landing: "/", token: q.token };
  const req = request("/api/demande/", input); req.headers.set("Cookie", "bd-photo=fictional-owner");
  let response = await invoke(req); assert.deepEqual(await response.json(), { reference: "BD-00000000000001", created: true });
  assert.equal(submission.p_key, input.key); assert.equal(submission.p_data.snapshot.revision, 7); assert.match(submission.p_owner, /^[a-f0-9]{64}$/);
  prior = true; response = await invoke(request("/api/demande/", input)); assert.equal((await response.json()).created, false); prior = false;
  response = await invoke(request("/api/demande/", { ...input, token: q.token + "invalid" })); assert.equal(response.status, 400);
  response = await invoke(request("/api/demande/", { ...input, channel: "whatsapp" })); assert.equal(response.status, 403);
});

test("light finalization preserves validation, deposit check, expected revision and atomic RPC", async () => {
  const input = { reference: "BD-00000000000001", expected: 5, fields: { detail: "اختبار", schedule: "Fictif", tableCents: 1200000, deliveryCents: 50000 }, finalize: true, depositBasisPoints: 5000 };
  let response = await invoke(request(path, { ...input, fields: { ...input.fields, schedule: "" } })); assert.match((await response.json()).error, /Renseignez/);
  response = await invoke(request(path, { ...input, depositBasisPoints: 3000 })); assert.match((await response.json()).error, /acompte a changé/);
  conflict = true; response = await invoke(request(path, input)); assert.equal((await response.json()).conflict, true); conflict = false;
  response = await invoke(request(path, input)); assert.deepEqual(await response.json(), { revision: 6, number: 1 });
  assert.equal(saved.p_expected, 5); assert.equal(saved.p_table, 1200000); assert.equal(saved.p_delivery, 50000); assert.equal(saved.p_paper.lang, "ar"); assert.equal(saved.p_paper.depositBasisPoints, 5000);
});
