import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createServer } from "node:net";
import { performance } from "node:perf_hooks";
import { setTimeout as sleep } from "node:timers/promises";
import { base, api, localContainer, service, ok, loginAs } from "../tests/local.mjs";
import { loopback } from "./local-stack.mjs";

loopback(process.env.MAILPIT_URL);
const full = process.argv.includes("--complet");
const html = ["/tables-basses/", "/tables-a-manger/", "/tables-basses/ronde-fumee/", "/tables-a-manger/rive-transparente/"];
const profiles = {
  cold: { name: "HTML · premier accès", count: html.length, rate: 2, maxP95: 1800, max429: 0 },
  warm: [[5, 4, 600], [20, 4, 600], [50, 3, 120]].map(([rate, short, long]) => ({
    name: "HTML · chaud", count: rate * (full ? long : short), rate, maxP95: 800, max429: 0,
  })),
  estimates: { name: "Estimation · répétée", count: 60, rate: 5, maxP95: 800, max429: 0 },
  confirmations: [
    { name: "Confirmation · trafic de fond", count: 5, rate: 1, maxP95: 2000, max429: 0 },
    { name: "Confirmation · pointe", count: 30, rate: 5, maxP95: 2000, max429: 8 },
  ],
};
const deadline = 10000;
const note = "Recette capacité " + randomUUID();
const actor = await loginAs('mohamed');
const headers = process.env.BENZART_TEST_PROXY === "netlify" ? { "x-nf-client-connection-ip": "192.0.2.54" }
  : process.env.BENZART_TEST_PROXY === "true" ? { "x-vercel-forwarded-for": "192.0.2.54" } : {};

async function sample(profile, run) {
  const start = performance.now();
  const samples = [];
  const seenCache = new Set();
  const jobs = [];
  let http429 = 0, http5xx = 0, otherErrors = 0;
  for (let i = 0; i < profile.count; i++) {
    await sleep(Math.max(0, start + 1000 * i / profile.rate - performance.now()));
    jobs.push((async () => {
      const sent = performance.now();
      try {
        const response = await run(i);
        const elapsed = performance.now() - sent;
        const cached = response.headers.get("x-nextjs-cache");
        if (cached) seenCache.add(cached);
        await response.arrayBuffer();
        if (response.status === 429) http429++;
        else if (response.status >= 500) http5xx++;
        else if (response.ok) samples.push(elapsed);
        else otherErrors++;
      } catch {
        otherErrors++;
      }
    })());
  }
  await Promise.all(jobs);
  samples.sort((a, b) => a - b);
  const successes = samples.length;
  const p95Ms = successes ? Math.round(samples[Math.ceil(successes * 0.95) - 1]) : null;
  return {
    ...profile, successes, http429, http5xx, otherErrors, p95_ms: p95Ms, nextCache: [...seenCache],
    passed: successes > 0 && successes >= profile.count - profile.max429 &&
      http429 <= profile.max429 && http5xx === 0 && otherErrors === 0 && p95Ms <= profile.maxP95,
  };
}

async function coldServer() {
  const reservation = createServer();
  await new Promise((resolve, reject) => {
    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", resolve);
  });
  const { port } = reservation.address();
  await new Promise((resolve) => reservation.close(resolve));
  const child = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port),
  ], { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error("Démarrage du processus froid trop long.")), 30000);
      child.once("error", reject);
      child.once("exit", (code) => reject(Error("Processus froid arrêté, code " + code)));
      child.stderr.on("data", () => {});
      child.stdout.on("data", (data) => {
        if (data.toString().includes("Ready in")) {
          clearTimeout(timer);
          resolve();
        }
      });
      child.once("close", () => clearTimeout(timer));
    });
    return { origin: "http://127.0.0.1:" + port, stop: () => child.kill() };
  } catch (error) {
    child.kill();
    throw error;
  }
}

const fetchPage = (origin, i) => fetch(origin + html[i % html.length], {
  redirect: "error", signal: AbortSignal.timeout(deadline),
});
const post = (path, payload) => api(path, payload, path.startsWith('admin/') ? actor.token : undefined, headers, AbortSignal.timeout(deadline));
const selected = (model, destination) => ({
  id: model.id, dims: model.config.reference, finish: model.config.finish, duo: false,
  ...(model.config.startingOffer && { baseMaterial: model.config.startingOffer.baseMaterial, deliveryDestination: destination }),
});
const models = ok(await service.from("models").select("id,slug,config")
  .in("slug", ["ronde-fumee", "rive-transparente"]).eq("status", "publie").order("slug"));
assert.equal(models.length, 2, "Publiez les deux fixtures de configuration sur la pile locale.");
const selections = [selected(models[0], "morocco"), selected(models[1], "morocco"), selected(models[1], "abroad")];

const responsesByKey = new Map();
const profileByKey = new Map();
const results = [];
let confirmed = false;
try {
  const server = await coldServer();
  try {
    results.push(await sample(profiles.cold, (i) => fetchPage(server.origin, i)));
  } finally {
    server.stop();
  }
  for (const [i] of html.entries()) {
    const response = await fetchPage(base, i);
    await response.arrayBuffer();
  }
  for (const profile of profiles.warm) {
    results.push(await sample(profile, (i) => fetchPage(base, i)));
  }
  const estimates = await Promise.all(selections.map(async (selection) => {
    const response = await post("estimation", selection);
    assert.equal(response.status, 200, "L’estimation utilisée par la confirmation doit être disponible.");
    const { token } = await response.json();
    assert.ok(token);
    return token;
  }));
  results.push(await sample(profiles.estimates, (i) => post("estimation", selections[i % selections.length])));

  for (const profile of profiles.confirmations) {
    const keys = Array.from({ length: profile.count }, () => randomUUID());
    for (const key of keys) profileByKey.set(key, profile.name);
    const resultsForProfile = await sample(profile, async (i) => {
      const index = i % 5 === 4 ? i - 1 : i;
      const key = keys[index];
      const response = await post("admin/dossier", {
        key, phone: "+12025550198", distinctProject: true,
        details: {project_label:'Capacité locale',brief:note,assigned_to:actor.id},
      });
      if (response.ok) {
        const { reference, created } = await response.clone().json();
        assert.match(reference, /^BD-[0-9A-F]{14}$/);
        const previous = responsesByKey.get(key) ?? [];
        previous.push({ reference, created });
        responsesByKey.set(key, previous);
      }
      return response;
    });
    results.push({ ...resultsForProfile, accepted_keys: keys.filter((key) => responsesByKey.has(key)).length });
  }
  const sql = "select k.key, q.reference from public.inquiries q left join benzart.submission_keys k on k.inquiry_id=q.id where q.note='" + note + "'";
  const rawRows = execFileSync("docker", ["exec", localContainer, "psql", "-XAt", "-F", " ", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
  const rows = rawRows ? rawRows.split(/\r?\n/).map((line) => line.split(" ")) : [];
  for (const result of results) {
    result.recorded_inquiries = rows.filter(([key]) => profileByKey.get(key) === result.name).length;
  }
  const replayed = [...responsesByKey.values()].filter((records) => records.length > 1 && new Set(records.map(r=>r.reference)).size === 1).length;
  confirmed = responsesByKey.size > 0 && replayed > 0 && rows.length === responsesByKey.size &&
    new Set(rows.map(([key]) => key)).size === rows.length &&
    new Set(rows.map(([, ref]) => ref)).size === rows.length &&
    rows.every(([key, ref]) => responsesByKey.get(key)?.every((record) => record.reference === ref));
  const report = {
    date: new Date().toISOString(), full,
    coldDefinition: "Nouveau processus Next.js, artefacts de pré-rendu présents, sans CDN.",
    p95Definition: "Jusqu’aux en-têtes pour HTML et estimation, jusqu’à la lecture du résultat pour les confirmations.",
    results, acceptedKeys: responsesByKey.size, recordedInquiries: rows.length, replayed, confirmed,
  };
  console.log(JSON.stringify(report, null, 2));
  fs.mkdirSync(".local", { recursive: true });
  fs.writeFileSync(".local/capacity.json", JSON.stringify(report, null, 2));
  if (!confirmed || results.some((result) => !result.passed)) process.exitCode = 1;
} finally {
  ok(await service.from("inquiries").delete().eq("note", note));
}
