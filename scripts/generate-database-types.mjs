import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve("supabase/package.json")), "dist", "supabase.js");
const types = execFileSync(process.execPath, [cli, "gen", "types", "--lang", "typescript", "--schema", "public"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "inherit"],
});
if (!types.includes("export type Database =")) throw new Error("Types Supabase manquants.");
const normalized = types.replaceAll("\r\n", "\n").replace(/[ \t]+$/gm, "").trimStart();
writeFileSync(new URL("../lib/database.types.ts", import.meta.url), normalized);
