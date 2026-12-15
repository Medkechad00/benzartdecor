import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// Never print matching values or excerpts. A finding identifies only its location.
const git = (...args) => execFileSync("git", args, { maxBuffer: 128 * 1024 * 1024 });
const sha = git("rev-parse", "HEAD").toString().trim();
const remote = git("ls-remote", "--heads", "--tags", "origin").toString().trim().split("\n");
const known = [...new Set(remote.map((line) => line.split(/\s+/)[0]))].filter((ref) => {
  try { git("cat-file", "-e", ref); return true; } catch { return false; }
});
if (!known.length) throw Error("Remote history could not be verified");
const commits = git("rev-list", sha, "--not", ...known).toString().trim().split("\n").filter(Boolean);
const objects = new Map();
for (const line of git("rev-list", "--objects", sha, "--not", ...known).toString().trim().split("\n")) {
  const [id, ...path] = line.split(" ");
  if (id) objects.set(id, path.join(" ") || "commit-or-tree:" + id);
}
for (const line of git("ls-tree", "-r", sha).toString().trim().split("\n")) {
  const [meta, path] = line.split("\t");
  if (path) objects.set(meta.split(" ")[2], path);
}
// Include the index so the pre-commit scan also checks newly staged files.
for (const line of git("ls-files", "--stage").toString().trim().split("\n")) {
  const [meta, path] = line.split("\t");
  if (path) objects.set(meta.split(" ")[1], path);
}
const patterns = {
  privateKey: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
  providerToken: /(?<![A-Za-z0-9_])(?:sbp_[A-Za-z0-9]{24,}|sb_secret_[A-Za-z0-9_-]{16,}|re_[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16})(?![A-Za-z0-9_])/g,
  jwt: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
  signedStorage: /https:\/\/[^\s"']+\/storage\/v1\/object\/sign\/[^\s"']+[?&]token=[A-Za-z0-9_.-]+/g,
  literalCredential: /(?:SECRET|SERVICE_ROLE_KEY|RESEND_API_KEY|PASSWORD|INTAKE_JWT|WORKER_JWT)["']?\s*[:=]\s*["'][A-Za-z0-9_+\/.=-]{24,}["']/g,
};
const knownSecrets = Object.entries(process.env)
  .filter(([key, value]) => /SECRET|TOKEN|JWT|KEY|PASSWORD/.test(key) && value?.length >= 16)
  .map(([, value]) => value);
const findings = [], sensitivePaths = [], assets = [];
const approvedBuildFontHashes = new Set([
  "480bfe447174badbde74a3660367e31b7b575c33a3e2f0540277f5c5c26dec4c",
  "424e8a0f2f3351b837613d472dfdc874148e2a0cc8901e79d8297a835e064291",
]);
let scanned = 0;
function inspect(bytes, location) {
  scanned++;
  const text = bytes.toString("utf8");
  for (const [kind, pattern] of Object.entries(patterns)) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) findings.push({ kind, location });
  }
  if (knownSecrets.some((value) => text.includes(value))) findings.push({ kind: "knownEnvironmentSecret", location });
}
// One batch process: also scans new commit messages, not only their final trees.
const ids = [...objects.keys()];
const batch = execFileSync("git", ["cat-file", "--batch"], {
  input: ids.join("\n") + "\n", maxBuffer: 128 * 1024 * 1024,
});
let offset = 0;
for (const id of ids) {
  const end = batch.indexOf(10, offset);
  const [, type, sizeText] = batch.subarray(offset, end).toString().split(" ");
  const size = Number(sizeText), start = end + 1;
  if (!["blob", "commit", "tag", "tree"].includes(type) || !Number.isFinite(size)) throw Error("Invalid Git object");
  const path = objects.get(id);
  if (type !== "tree") inspect(batch.subarray(start, start + size), id + ":" + path);
  if (type === "blob" && /(?:^|\/)(?:\.env[^/]*|\.dev\.vars[^/]*|[^/]*\.(?:dump|pdf|pem|key|pfx|sql\.gz|ttf|otf))$/i.test(path)
      && ![".env.example", ".dev.vars.example"].includes(path)) sensitivePaths.push({ id, path });
  offset = start + size + 1;
}
function walk(path) {
  if (!existsSync(path)) return;
  if (statSync(path).isFile()) {
    const bytes = readFileSync(path);
    inspect(bytes, path);
    assets.push({ path, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") });
    return;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const file = join(path, entry.name);
    if (entry.isSymbolicLink()) throw Error("Review generated symlink before publication: " + file);
    if (entry.isDirectory()) walk(file);
    else {
      const bytes = readFileSync(file);
      inspect(bytes, file);
      assets.push({ path: file, bytes: statSync(file).size, sha256: createHash("sha256").update(bytes).digest("hex") });
      if (/\.(?:ttf|otf|pdf|dump|pem|key|sql\.gz)$/i.test(file)) sensitivePaths.push({ path: file,
        licensedBuildAsset: approvedBuildFontHashes.has(createHash("sha256").update(bytes).digest("hex")) });
    }
  }
}
for (const path of ["public", ".next/static", ".next/server", ".open-next/assets", ".open-next/cache", ".open-next/server-functions", ".open-next/middleware", ".open-next/worker.js", ".local/cloudflare/full-dry-run"]) walk(path);
const result = { sha, commitsNotOnRemote: commits, scanned, findings, sensitivePaths, assets,
  note: "Automated patterns require manual review; licensed font build assets need deployment rights. Not a Netlify trigger approval." };
mkdirSync(".local/cloudflare", { recursive: true });
writeFileSync(".local/cloudflare/publication-audit.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify({ sha, commitsNotOnRemote: commits, scanned, findings, sensitivePaths, generatedAssets: assets.length }, null, 2));
if (findings.length || sensitivePaths.some((item) => !item.licensedBuildAsset)) process.exitCode = 1;
