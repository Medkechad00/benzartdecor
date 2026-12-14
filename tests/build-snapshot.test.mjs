import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import ts from "typescript";
const require = createRequire(import.meta.url);
test("all public readers share an immutable, hash-checked build snapshot; runtime cannot read it", () => {
  const keys = ["BENZART_PUBLIC_SNAPSHOT_FILE", "BENZART_BUILD_TARGET", "BENZART_DEPLOY_ENV", "SITE_LIVE"], saved = keys.map(k => process.env[k]);
  let data = { models: [{ id: "published-a" }], published_guides: [{ id: "guide-a" }] };
  const wrap = value => ({ data: value, revision: createHash("sha256").update(JSON.stringify(value)).digest("hex") });
  let captured = wrap(data);
  const load = () => {
    const code = ts.transpileModule(fs.readFileSync("lib/build-snapshot.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    const module = { exports: {} };
    new Function("require", "module", "exports", code)(id => id === "server-only" ? {} : id === "node:fs" ? { readFileSync: () => JSON.stringify(captured) } : require(id), module, module.exports);
    return module.exports.buildSnapshotRows;
  };
  try {
    Object.assign(process.env, { BENZART_PUBLIC_SNAPSHOT_FILE: "private-snapshot", BENZART_BUILD_TARGET: "cloudflare", BENZART_DEPLOY_ENV: "recette", SITE_LIVE: "false" });
    const rows = load(); const first = rows("models"); first[0].id = "caller-mutation";
    captured = wrap({ models: [{ id: "published-b" }], published_guides: [{ id: "guide-b" }] });
    assert.equal(rows("models")[0].id, "published-a"); assert.equal(rows("published_guides")[0].id, "guide-a");
    assert.throws(() => rows("private_inquiries"), /Missing immutable public build table/);
    captured.revision = "invalid"; assert.throws(() => load()("models"), /hash mismatch/);
    process.env.SITE_LIVE = "true"; assert.throws(() => load()("models"), /build-only and recipe-only/);
    delete process.env.BENZART_PUBLIC_SNAPSHOT_FILE; assert.equal(load()("models"), null);
  } finally { keys.forEach((k, i) => saved[i] === undefined ? delete process.env[k] : process.env[k] = saved[i]); }
});
