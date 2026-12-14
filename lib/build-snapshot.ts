import "server-only";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
let snapshot: { revision: string; data: Record<string, unknown[]> } | undefined;
export function buildSnapshotRows<T>(table: string): T[] | null {
  const file = process.env.BENZART_PUBLIC_SNAPSHOT_FILE;
  if (!file) return null;
  if (process.env.BENZART_BUILD_TARGET !== "cloudflare" || process.env.BENZART_DEPLOY_ENV !== "recette" || process.env.SITE_LIVE !== "false") throw Error("Snapshot is build-only and recipe-only");
  if (!snapshot) {
    const value = JSON.parse(readFileSync(file, "utf8"));
    if (createHash("sha256").update(JSON.stringify(value.data)).digest("hex") !== value.revision) throw Error("Build snapshot hash mismatch");
    snapshot = value;
  }
  const rows = snapshot!.data[table];
  if (!Array.isArray(rows)) throw Error("Missing immutable public build table: " + table);
  return structuredClone(rows) as T[];
}
