import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { z } from "zod";
import { guestMediaDenial } from "../cloudflare/guest-guard.mjs";
const require = createRequire(import.meta.url);
function source(file, deps = {}) {
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const module = { exports: {} }; new Function("require", "module", "exports", code)(id => deps[id] ?? (id === "@/lib/flow-trace" ? { phase: (_name, work) => work() } : require(id)), module, module.exports); return module.exports;
}

test("quote money formatters are reused without changing FR/EN/AR amounts, totals or RTL", () => {
  const Native = Intl.NumberFormat; let created = 0;
  Intl.NumberFormat = class extends Native { constructor(...args) { super(...args); created++; } };
  try {
    const { PrintableQuote } = source("components/PrintableQuote.tsx");
    const { renderToStaticMarkup } = require("react-dom/server"), { createElement } = require("react");
    for (const lang of ["fr", "en", "ar"]) {
      const props = { paper: { lang, labels: Array.from({ length: 12 }, (_, i) => "label" + i), model: "Recette", reference: "BD-00000000000000", depositBasisPoints: 5000 }, fields: { detail: "Fictif", schedule: "Fictif", tableCents: 1200000, deliveryCents: 50000 }, date: "test" };
      const first = renderToStaticMarkup(createElement(PrintableQuote, props));
      assert.equal(renderToStaticMarkup(createElement(PrintableQuote, props)), first);
      for (const amount of [12000, 500, 12500, 6250]) assert.ok(first.includes(new Native(lang).format(amount) + " MAD"));
      assert.ok(first.includes('dir="' + (lang === "ar" ? "rtl" : "ltr") + '"'));
    }
    assert.equal(created, 3, "one formatter per language, not five per render");
  } finally { Intl.NumberFormat = Native; }
});

test("quote mutation keeps authorization, validation, concurrency and Netlify refresh, without Workers page rerender", async () => {
  const old = process.env.BENZART_RUNTIME; let writes = [], refreshes = 0, authCalls = 0, conflict = false;
  const quote = source("lib/quote.ts", { "./languages": { languages: ["fr", "en", "ar"] }, "./order-content": { percent: n => String(n) } });
  const client = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "fake-inquiry", snapshot: {}, language: "ar" } }) }) }) }), rpc: (_name, args) => ({ single: async () => { writes.push(args); return conflict ? { error: { code: "40001" } } : { data: { revision: args.p_expected + 1, finalized_number: args.p_paper ? 1 : null } }; } }) };
  const { saveQuote } = source("app/dashboard/(prive)/demandes/[reference]/devis/actions.ts", {
    "next/cache": { revalidatePath: () => refreshes++ }, "@/lib/dashboard": { staff: async () => { authCalls++; return { client }; } },
    "@/lib/db": { settings: async () => ({ email: "test@example.test" }) }, "@/lib/quote": quote,
    "@/lib/quote-paper": { quotePaper: () => ({ immutable: true }) }, "@/lib/order-content-data": { orderConditions: async () => ({ depositPercent: 50 }) },
  });
  const input = { reference: "BD-00000000000000", expected: 0, fields: { detail: "Fictif", schedule: "Fictif", tableCents: 1200000, deliveryCents: 50000 }, finalize: false, depositBasisPoints: 5000 };
  try {
    process.env.BENZART_RUNTIME = "cloudflare";
    assert.equal((await saveQuote(input)).revision, 1); assert.equal(refreshes, 0); assert.equal(writes[0].p_paper, null);
    assert.ok((await saveQuote({ ...input, finalize: true, depositBasisPoints: 4000 })).error); assert.equal(writes.length, 1);
    assert.ok((await saveQuote({ ...input, finalize: true, fields: { ...input.fields, tableCents: null } })).error); assert.equal(writes.length, 1);
    assert.equal((await saveQuote({ ...input, finalize: true })).number, 1); assert.deepEqual(writes[1].p_paper, { immutable: true });
    assert.equal(writes[1].p_expected, 0); assert.equal(writes[1].p_table, 1200000); assert.equal(writes[1].p_delivery, 50000);
    conflict = true; assert.equal((await saveQuote(input)).conflict, true); conflict = false;
    delete process.env.BENZART_RUNTIME; await saveQuote(input); assert.equal(refreshes, 1); assert.equal(authCalls, 6);
    const sample = new Date("2026-12-14T12:00:00Z");
    for (const lang of ["fr", "en", "ar"]) assert.equal(quote.quoteDate(sample, lang), new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "Africa/Casablanca" }).format(sample));
  } finally { old === undefined ? delete process.env.BENZART_RUNTIME : process.env.BENZART_RUNTIME = old; }
});

test("guest media denial never authenticates a cookie, never caches, and leaves writes to the existing handler", () => {
  for (const path of ["/api/admin/image/", "/api/admin/media/"]) {
    const response = guestMediaDenial(new Request("https://recipe.test" + path)); assert.equal(response.status, 401);
    assert.equal(response.headers.get("cache-control"), "private, no-store"); assert.equal(response.headers.get("cloudflare-cdn-cache-control"), "no-store");
    assert.equal(guestMediaDenial(new Request("https://recipe.test" + path, { headers: { Cookie: "bd-access=forged" } })), null, "forged/present token must be verified by Auth/RLS");
    assert.equal(guestMediaDenial(new Request("https://recipe.test" + path, { method: "POST" })), null);
  }
  assert.equal(guestMediaDenial(new Request("https://recipe.test/api/estimation/")), null);
});
