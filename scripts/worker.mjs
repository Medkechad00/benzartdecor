import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
const o = new URL(process.env.SITE_URL);
if (!["127.0.0.1", "localhost"].includes(o.hostname))
  throw Error("Ce lanceur est réservé à la recette locale.");
const preview = process.argv.includes("--preview-purge");
const once = preview || process.argv.includes("--once");
const url = o.origin + "/api/maintenance/" + (preview ? "?preview=purge" : "");
do {
  try {
    const r = await fetch(url, {
      headers: { authorization: "Bearer " + process.env.CRON_SECRET },
    });
    if (!r.ok) throw Error("HTTP " + r.status);
    console.log(JSON.stringify(await r.json(), null, preview ? 2 : undefined));
  } catch (e) {
    console.error("Worker :", e.message);
    if (once) process.exitCode = 1;
  }
  if (!once) await new Promise((resolve) => setTimeout(resolve, 30000));
} while (!once);
