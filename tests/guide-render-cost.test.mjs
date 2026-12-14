import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
const require = createRequire(import.meta.url);
function source(name, dependencies = {}) {
  const code = ts.transpileModule(fs.readFileSync("lib/" + name + ".ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", code)(id => dependencies[id] ?? require(id), module, module.exports);
  return module.exports;
}
const languages = source("languages");
const content = source("guide-content", { "./languages": languages });
const conditions = source("order-content", { "./languages": languages });

test("Index des guides : liens trilingues sans développer les corps ; textes visibles et conditions actualisés", async () => {
  const copy = JSON.parse(fs.readFileSync("lib/quote-guide-copy.json", "utf8"));
  const rows = Object.entries(copy).map(([language, item]) => ({
    id: "quote-guide", kind: null, position: 1, language, slug: item.slug,
    content: { ...item.content, intro: "{{moroccoTiming}} {{depositRate}}" },
    home_slot: null, dining: true, coffee: true,
  }));
  let terms = { weeksMin: 4, weeksMax: 5, depositPercent: 50,
    timingStart: { fr: "l’acompte", en: "the deposit", ar: "العربون" },
    estimateLabel: { fr: "hors livraison", en: "excluding delivery", ar: "دون التوصيل" },
    quoteFees: { fr: "Recette", en: "Recipe", ar: "تجربة" } };
  const calls = [];
  const q = { select: () => q, order: () => q,
    then: (resolve, reject) => Promise.resolve({ data: rows, error: null }).then(resolve, reject) };
  const guides = source("guide-data", {
    "server-only": {}, "react": { cache: fn => fn },
    "next/cache": { unstable_cache: (fn, keys, options) => {
      assert.deepEqual(options.tags, ["guides", "order-conditions"]);
      assert.equal(options.revalidate, 60);
      assert.ok(!keys.includes("published-guides-v2"));
      return fn;
    } },
    "./db": { db: () => ({ from: table => { assert.equal(table, "published_guides"); return q; } }) },
    "./build-snapshot": { buildSnapshotRows: () => null },
    "./guide-content": content, "./languages": languages,
    "./order-content-data": { orderConditions: async () => structuredClone(terms) },
    "./order-content": { conditionText: (text, lang, value) => {
      calls.push(lang); return conditions.conditionText(text, lang, value);
    } },
  });
  const index = await guides.publishedGuides();
  assert.equal(index.length, 3);
  const links = guides.guideLinks(index, "quote-guide");
  assert.deepEqual(Object.keys(links).sort(), ["ar", "en", "fr"]);
  assert.equal(calls.length, 0, "navigation does not expand any guide body");
  assert.match(index[0].content.intro, /4 à 5/);
  assert.ok(calls.every(lang => lang === "fr"), "only the requested translation is expanded");
  const rendered = calls.length;
  assert.match(JSON.stringify(index[0].content), /4 à 5/);
  assert.equal(calls.length, rendered, "metadata and page reuse the same rendered body");
  assert.doesNotMatch(index[2].content.intro, /\{\{/);
  assert.match(index[2].content.intro, /٤ إلى ٥/);
  terms = { ...terms, weeksMin: 6, weeksMax: 7, depositPercent: 60 };
  const updated = await guides.publishedGuides();
  assert.deepEqual(guides.guideLinks(updated, "quote-guide"), links);
  assert.match(updated[0].content.intro, /6 à 7/);
  assert.match(updated[0].content.intro, /60 %/);
  assert.match(index[0].content.intro, /4 à 5/, "no mutation of an existing render snapshot");
  rows[0].content = { title: "invalid published document" };
  await assert.rejects(guides.publishedGuides(), "published content validation is retained");
});
