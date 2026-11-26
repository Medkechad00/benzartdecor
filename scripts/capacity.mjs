import { performance } from "node:perf_hooks";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { base, api, service, ok } from "../tests/local.mjs";
const full = process.argv.includes("--complet");
const routes = [
  "/tables-basses/",
  "/tables-a-manger/",
  "/tables-basses/ronde-fumee/",
  "/tables-a-manger/riviere-verte/",
];
const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
async function sample(name, rate, seconds, run) {
  const start = performance.now(),
    samples = [],
    jobs = [];
  let errors = 0,
    limited = 0;
  for (let i = 0; i < rate * seconds; i++) {
    await sleep(start + (1000 * i) / rate - performance.now());
    jobs.push(
      (async () => {
        const t = performance.now();
        try {
          const r = await run(i);
          const elapsed = performance.now() - t;
          if (r.status === 429) limited++;
          else if (!r.ok) errors++;
          else samples.push(elapsed);
          await r.arrayBuffer();
        } catch {
          errors++;
        }
      })(),
    );
  }
  await Promise.all(jobs);
  samples.sort((a, b) => a - b);
  return {
    name,
    rate,
    seconds,
    count: jobs.length,
    success: samples.length,
    limited,
    errors,
    p95_ms: Math.round(samples[Math.ceil(samples.length * 0.95) - 1] || 0),
  };
}
for (const p of routes) await (await fetch(base + p)).arrayBuffer();
const m = ok(
  await service.from("models").select("*").eq("slug", "ronde-fumee").single(),
);
const q = await (
  await api("estimation", {
    id: m.id,
    finish: m.config.finish,
    dims: m.config.reference,
    duo: false,
  })
).json();
const keys = [],
  refs = new Set();
const write = async (i) => {
  const key = i % 9 === 8 ? keys.at(-1) : randomUUID();
  keys.push(key);
  const r = await api("demande", {
    key,
    channel: "catalogue",
    token: q.token,
    note: "Recette de capacité locale",
    phone: "+12025550198",
    source: "direct",
    landing: "/",
  });
  if (r.ok) refs.add((await r.clone().json()).reference);
  return r;
};
const reads = async () => {
  const report = [];
  for (const [rate, seconds] of [
    [5, full ? 600 : 8],
    [20, full ? 600 : 8],
    [50, full ? 120 : 8],
  ])
    report.push(
      await sample("HTML chaud", rate, seconds, (i) =>
        fetch(base + routes[i % routes.length]),
      ),
    );
  return report;
};
const writes = async () => [
  await sample("Confirmation", 1, full ? 300 : 5, write),
  await sample("Confirmation", 5, full ? 60 : 2, write),
];
const results = await Promise.all([reads(), writes()]);
const dbRows = ok(
  await service
    .from("inquiries")
    .select("reference")
    .eq("phone", "+12025550198")
    .eq("note", "Recette de capacité locale"),
);
const confirmed = [...refs].every((ref) =>
  dbRows.some((row) => row.reference === ref),
);
const report = {
  date: new Date().toISOString(),
  machine: "Windows · boucle locale · build Next.js · Supabase Docker",
  full,
  results: results.flat(),
  confirmed,
};
console.log(JSON.stringify(report, null, 2));
fs.mkdirSync(".local", { recursive: true });
fs.writeFileSync(".local/capacity.json", JSON.stringify(report, null, 2));
if (refs.size)
  ok(
    await service
      .from("inquiries")
      .delete()
      .in("reference", [...refs]),
  );
if (!confirmed || report.results.some((x) => x.errors)) process.exitCode = 1;
