import { spawn, execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync, realpathSync, renameSync } from "node:fs";
import { resolve, sep } from "node:path";
import { loadEnvFile } from "node:process";

if (existsSync(".env.local")) loadEnvFile(".env.local");
const action = process.argv[2];
if (!["build", "preview", "deploy", "dry-run"].includes(action)) throw Error("Unknown Workers command");
// Keep real account/recipe settings in an ignored configuration, not in the template.
const wranglerConfig = process.env.BENZART_WRANGLER_CONFIG || "wrangler.jsonc";
const local = (url) => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
const supabase = new URL(process.env.SUPABASE_URL || "https://missing.example.invalid");
const site = new URL(process.env.SITE_URL || "https://missing.example.invalid");
if (supabase.hostname === "payfkahfedzyojexgbck.supabase.co") throw Error("Live Supabase is forbidden for this migration candidate");
if (process.env.SITE_LIVE !== "false" || process.env.PURGE_PROSPECTS !== "false") throw Error("Recette must remain noindex with purge disabled");
if (!local(supabase) && !process.env.BENZART_RECETTE_SUPABASE_REF) throw Error("Verify and pin the hosted recette project ref first");
if (!local(supabase) && supabase.hostname !== process.env.BENZART_RECETTE_SUPABASE_REF + ".supabase.co") throw Error("Recette Supabase identity mismatch");
if (action === "preview" && (!local(site) || !local(supabase))) throw Error("Local preview requires local site and Supabase");
if (action === "build") {
  mkdirSync(".local/cloudflare", { recursive: true });
  writeFileSync(".local/cloudflare/build-ready.json", JSON.stringify({ ready: false }));
  // Preserve the last known URL set for tombstones before OpenNext cleans output.
  if (existsSync(".open-next/pilot-manifest.mjs")) {
    const previous = (await import("../.open-next/pilot-manifest.mjs?previous=" + Date.now())).default;
    writeFileSync(".local/cloudflare/previous-public-paths.json", JSON.stringify(Object.keys(previous.pages)));
  }
  await (await import("./capture-public-snapshot.mjs")).capturePublicSnapshot();
  // unstable_cache persists across builds. A publication build must read the
  // current public data, including a change made less than 60 seconds ago.
  const root = realpathSync(".");
  const cache = resolve(".next/cache/fetch-cache");
  const archive = resolve(".local/cloudflare/cache-before-pilot-" + Date.now());
  if (existsSync(cache)) {
    if (realpathSync(cache) !== cache || !cache.startsWith(root + sep) || !archive.startsWith(root + sep)) throw Error("Unsafe build cache path");
    mkdirSync(resolve(".local/cloudflare"), { recursive: true });
    renameSync(cache, archive);
    console.log("Previous build data cache archived privately; public snapshot will be refreshed");
  }
  await import("./prepare-cloudflare-fonts.mjs");
  await (await import("./prepare-public-performance.mjs")).preparePublicPerformance();
}
if (action === "deploy") {
  await (await import("./verify-public-build.mjs")).verifyPublicBuild();
  const ready = JSON.parse(readFileSync(".local/cloudflare/build-ready.json", "utf8"));
  if (!ready.ready || ready.sha !== execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim()) throw Error("A failed or stale publication build cannot be deployed");
  const current = await (await import("./capture-public-snapshot.mjs")).readPublicSnapshot();
  if (ready.revision !== current.revision) throw Error("Public data changed after the build: rebuild instead of deploying stale pages/sitemap");
  if (local(site) || local(supabase) || !site.hostname.endsWith(".workers.dev")) throw Error("Deploy only to an isolated workers.dev recette");
  if (execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim()) {
    throw Error("Commit and audit a clean migration candidate before deployment");
  }
  const config = readFileSync(wranglerConfig, "utf8");
  if (/replace-with-|example\.invalid/.test(config)) throw Error("Replace Wrangler placeholders privately before deployment");
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const remote = execFileSync("git", ["ls-remote", "--heads", "origin", "refs/heads/codex/cloudflare-workers"], { encoding: "utf8" }).trim().split(/\s+/)[0];
  const audit = JSON.parse(readFileSync(".local/cloudflare/publication-audit.json", "utf8"));
  if (sha !== remote || audit.sha !== sha || audit.findings.length || audit.sensitivePaths.some((item) => !item.licensedBuildAsset)) {
    throw Error("Deployment requires an audited candidate matching the migration branch on GitHub");
  }
}
const args = action === "dry-run"
  ? ["wrangler", "deploy", "--config", wranglerConfig, "--dry-run", "--outdir", ".local/cloudflare/full-dry-run"]
  : ["opennextjs-cloudflare", action, ...(action === "build" ? [] : ["--config", wranglerConfig])];
const secrets = Object.entries(process.env)
  .filter(([key, value]) => /SECRET|TOKEN|JWT|KEY|PASSWORD|FONT_SOURCE/.test(key) && value?.length >= 8)
  .map(([, value]) => value).sort((a, b) => b.length - a.length);
const redact = (value) => {
  let text = String(value);
  for (const secret of secrets) text = text.replaceAll(secret, "[REDACTED]");
  return text.replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[REDACTED_JWT]")
    .replace(/([?&]token=)[^\s"'&]+/g, "$1[REDACTED]");
};
const [command, ...commandArgs] = args;
const packageName = command === "wrangler" ? "wrangler" : "@opennextjs/cloudflare";
const packagePath = "node_modules/" + packageName;
const bins = JSON.parse(readFileSync(packagePath + "/package.json", "utf8")).bin;
const entry = typeof bins === "string" ? bins : bins[command];
const child = spawn(process.execPath, [packagePath + "/" + entry, ...commandArgs], {
  env: { ...process.env, ...(action === "build" ? { BENZART_BUILD_TARGET: "cloudflare" } : {}) },
});
child.on("error", () => { process.exitCode = 1; });
function maskedLines(stream, output) {
  let pending = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    pending += chunk;
    const end = pending.lastIndexOf("\n");
    if (end >= 0) { output.write(redact(pending.slice(0, end + 1))); pending = pending.slice(end + 1); }
  });
  stream.on("end", () => { if (pending) output.write(redact(pending)); });
}
maskedLines(child.stdout, process.stdout);
maskedLines(child.stderr, process.stderr);
child.on("exit", async (code) => {
  process.exitCode = code ?? 1;
  if (action === "build" && code === 0) {
    try {
      const captured = JSON.parse(readFileSync(process.env.BENZART_PUBLIC_SNAPSHOT_FILE, "utf8"));
      const current = await (await import("./capture-public-snapshot.mjs")).readPublicSnapshot();
      if (current.revision !== captured.revision) throw Error("Public data changed during the build: keep last deployment and rebuild");
      await (await import("./prepare-public-performance.mjs")).finishPublicPerformance();
      await (await import("./prepare-flow-worker.mjs")).prepareFlowWorker();
      (await import("./prepare-static-pilot.mjs")).prepareStaticPilot();
    }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
});
