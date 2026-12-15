import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, sep } from "node:path";

// Public deployment settings only. Runtime secrets are configured separately on the Worker.
const env = process.env;
const site = new URL(env.SITE_URL || "https://missing.example.invalid");
const data = new URL(env.SUPABASE_URL || "https://missing.example.invalid");
const ref = env.BENZART_RECETTE_SUPABASE_REF;
const name = env.BENZART_WORKER_NAME;
const account = env.CLOUDFLARE_ACCOUNT_ID;
if (env.SITE_LIVE !== "false" || env.PURGE_PROSPECTS !== "false" || env.BENZART_CRON_ENABLED !== "false" ||
    env.BENZART_RUNTIME !== "cloudflare" || env.BENZART_DEPLOY_ENV !== "recette" ||
    !ref || !/^[a-z]{20}$/.test(ref) || ref === "payfkahfedzyojexgbck" ||
    data.protocol !== "https:" || data.hostname !== ref + ".supabase.co" || data.username || data.password ||
    site.protocol !== "https:" || !site.hostname.endsWith(".workers.dev") || site.username || site.password ||
    !name || !/^[a-z0-9][a-z0-9-]+$/.test(name) || site.hostname.split(".")[0] !== name ||
    !account || !/^[a-f0-9]{32}$/.test(account)) {
  throw Error("Verify an isolated workers.dev recipe, its distinct Supabase ref and account before configuration");
}
const folder = resolve(".local/cloudflare");
const output = resolve(env.BENZART_WRANGLER_CONFIG || ".local/cloudflare/wrangler-hosted.json");
if (!output.startsWith(folder + sep)) throw Error("Use an ignored .local/cloudflare configuration path");
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
config.name = name;
config.account_id = account;
config.main = resolve("cloudflare/worker.mjs");
config.assets.directory = resolve(".open-next/assets");
config.services = [{ binding: "WORKER_SELF_REFERENCE", service: name }];
config.images = { binding: "IMAGES" };
config.triggers = { crons: [] };
config.vars = Object.fromEntries([
  "SITE_URL", "SITE_LIVE", "SUPABASE_URL", "BENZART_RUNTIME", "BENZART_DEPLOY_ENV",
  "BENZART_RECETTE_SUPABASE_REF", "BENZART_PREPROD_FIXTURES", "PURGE_PROSPECTS", "BENZART_CRON_ENABLED",
  "NEXT_PUBLIC_LICENSED_FONTS", "NEXT_PUBLIC_VERCEL_ANALYTICS", "NEXT_PUBLIC_GA_ID",
].filter(key => env[key] !== undefined).map(key => [key, env[key]]));
config.vars.BENZART_BUILD_SHA = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
mkdirSync(folder, { recursive: true });
writeFileSync(output, JSON.stringify(config, null, 2));
console.log("Ignored recipe configuration prepared; no secrets copied; no cron or custom domain");
