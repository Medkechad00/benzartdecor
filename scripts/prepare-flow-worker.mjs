import { build } from "esbuild";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
// No domain/business code is forked. Only framework/data transport adapters differ.
export async function prepareFlowWorker() {
  const runtime = resolve("cloudflare/flow/runtime.mjs"), shim = resolve("cloudflare/flow/next-shim.mjs");
  const aliases = {
    [resolve("lib/db.ts")]: runtime, [resolve("lib/dashboard.ts")]: runtime,
    [resolve("lib/order-content-data.ts")]: runtime,
    "next/server": shim, "next/headers": shim, "next/cache": shim,
  };
  const plugin = { name: "flow-transports", setup(b) {
    b.onResolve({ filter: /^(?:server-only)$/ }, () => ({ path: "empty", namespace: "flow-empty" }));
    b.onLoad({ filter: /.*/, namespace: "flow-empty" }, () => ({ contents: "" }));
    b.onResolve({ filter: /.*/ }, args => {
      if (aliases[args.path]) return { path: aliases[args.path] };
      if (args.path.startsWith(".") || args.path.startsWith("@/")) {
        const base = args.path.startsWith("@/") ? resolve(args.path.slice(2)) : resolve(args.resolveDir, args.path);
        if (aliases[base] || aliases[base + ".ts"]) return { path: aliases[base] || aliases[base + ".ts"] };
      }
    });
  }};
  mkdirSync(".local/cloudflare", { recursive: true });
  const graphs = {};
  for (const [name, entry, output] of [["write", "entry.ts", "flow-worker.mjs"], ["get", "get.ts", "flow-get.mjs"]]) {
    const result = await build({ entryPoints: ["cloudflare/flow/" + entry], outfile: ".open-next/" + output, bundle: true, format: "esm", platform: "node", target: "es2022", plugins: [plugin], minify: true, external: ["node:*"], metafile: true });
    graphs[name] = result.metafile;
  }
  const forbidden = Object.keys(graphs.get.inputs).filter(p => /(?:lib\/(?:domain|intake|quote-paper|http)\.ts|devis\/actions\.ts)$/.test(p.replaceAll("\\", "/")));
  assert.deepEqual(forbidden, [], "GET must not import pricing, intake or quote mutations");
  assert.ok(Object.values(graphs.get.outputs).every(o => !o.imports.some(i => i.path === "node:crypto")), "GET must not initialize the selection signing dependency");
  writeFileSync(".local/cloudflare/flow-imports.json", JSON.stringify(graphs, null, 2));
  const actions = resolve("cloudflare/flow/client-actions.mjs");
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  await build({ entryPoints: ["cloudflare/flow/client.tsx"], outfile: ".open-next/assets/__benzart_flow/editor-" + sha + ".js", bundle: true, format: "iife", platform: "browser", target: "es2022", minify: true,
    define: { "process.env.NODE_ENV": '"production"' }, plugins: [{ name: "flow-client", setup(b) {
      b.onResolve({ filter: /^server-only$/ }, () => ({ path: "empty", namespace: "flow-empty" }));
      b.onLoad({ filter: /.*/, namespace: "flow-empty" }, () => ({ contents: "" }));
      b.onResolve({ filter: /^next\/navigation$/ }, () => ({ path: actions }));
      b.onResolve({ filter: /^(?:\.\/db|@\/lib\/db)$/ }, args => args.importer.endsWith("quote-paper.ts") ? { path: actions } : undefined);
      b.onResolve({ filter: /^\.\/actions$/ }, args => args.importer.endsWith("devis/editor.tsx") || args.importer.endsWith("devis\\editor.tsx") ? { path: actions } : undefined);
    }}] });
  console.log("Limited flow worker and browser editor bundled from existing domain/actions.");
}
