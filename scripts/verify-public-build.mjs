import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readPublicSnapshot } from "./capture-public-snapshot.mjs";
export async function verifyPublicBuild() {
  const ready = JSON.parse(readFileSync(".local/cloudflare/build-ready.json", "utf8"));
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (!ready.ready || ready.sha !== sha) throw Error("Failed or stale public build: deployment blocked");
  const manifest = (await import("../.open-next/pilot-manifest.mjs?verify=" + Date.now())).default;
  const hash = value => createHash("sha256").update(value).digest("hex");
  if (hash(JSON.stringify(manifest)) !== ready.manifestHash || manifest.sha !== sha) throw Error("Manifest changed after successful build");
  for (const page of Object.values(manifest.pages)) for (const file of [page.html, page.rsc].filter(Boolean)) {
    if (!file.path.startsWith("/__benzart_pilot/") || file.path.includes("..") || hash(readFileSync(".open-next/assets" + file.path)) !== file.sha256) throw Error("Snapshot asset changed after build");
  }
  if ((await readPublicSnapshot()).revision !== ready.revision) throw Error("New publication or withdrawal pending: rebuild pages and sitemap together");
  return ready;
}
