import { writeFileSync, renameSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

export async function readPublicSnapshot() {
  const origin = new URL(process.env.SUPABASE_URL);
  if (process.env.SITE_LIVE !== "false" || origin.hostname === "payfkahfedzyojexgbck.supabase.co") throw Error("Recipe snapshot only");
  const response = await fetch(new URL("/rest/v1/rpc/bz_public_build_snapshot", origin), {
    method: "POST", headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: "Bearer " + process.env.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: "{}", cache: "no-store", signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw Error("Public snapshot RPC failed: HTTP " + response.status);
  const data = await response.json();
  for (const table of ["models", "site_settings", "client_stories", "published_guides", "published_catalogue_display", "published_order_content"]) if (!Array.isArray(data[table])) throw Error("Incomplete public snapshot");
  if (data.models.some(m => m.status !== "publie") || data.client_stories.some(s => !s.published)) throw Error("Non-public row in build snapshot");
  const revision = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  return { revision, data };
}
export async function capturePublicSnapshot() {
  const { revision, data } = await readPublicSnapshot();
  mkdirSync(".local/cloudflare", { recursive: true });
  const file = resolve(".local/cloudflare/public-build-snapshot.json");
  writeFileSync(file + ".tmp", JSON.stringify({ revision, data })); renameSync(file + ".tmp", file);
  process.env.BENZART_PUBLIC_SNAPSHOT_FILE = file;
  console.log("Public MVCC snapshot captured: " + revision);
  return { revision, data };
}
