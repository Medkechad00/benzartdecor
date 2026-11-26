import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
const o = new URL(process.env.SITE_URL);
if (!["127.0.0.1", "localhost"].includes(o.hostname))
  throw Error("Ce lanceur est réservé à la recette locale.");
const once = process.argv.includes("--once");
do {
  try {
    const r = await fetch(o.origin + "/api/maintenance/", {
      headers: { authorization: "Bearer " + process.env.CRON_SECRET },
    });
    if (!r.ok) throw Error("HTTP " + r.status);
    console.log(await r.json());
  } catch (e) {
    console.error("Worker :", e.message);
    if (once) process.exitCode = 1;
  }
  if (!once) await new Promise((resolve) => setTimeout(resolve, 30000));
} while (!once);
