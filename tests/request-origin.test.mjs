import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const module = { exports: {} };
class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
const code = ts.transpileModule(readFileSync("lib/http.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
new Function("module", "exports", "require", code)(module, module.exports, id => id === "./db" ? { Problem } : {});
const { sameOrigin } = module.exports;

test("Native Next.js origin uses the browser Host without trusting forwarded hosts", () => {
  const request = (origin, extra = {}) => new Request("http://localhost:3020/api/estimation/", {
    headers: { host: "127.0.0.1:3020", ...(origin ? { origin } : {}), ...extra },
  });
  assert.doesNotThrow(() => sameOrigin(request("http://127.0.0.1:3020")));
  for (const origin of [null, "null", "https://evil.example", "http://localhost:3020", "https://127.0.0.1:3020"]) {
    assert.throws(() => sameOrigin(request(origin, { "x-forwarded-host": "evil.example" })), e => e.status === 403);
  }
  assert.doesNotThrow(() => sameOrigin(new Request("https://preview.vercel.app/api/estimation/", {
    headers: { host: "preview.vercel.app", origin: "https://preview.vercel.app" },
  })));
});
