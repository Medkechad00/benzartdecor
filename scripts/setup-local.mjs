import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { models } from "../supabase/demo/catalogue.mjs";
import { roleToken } from "./service-tokens.mjs";
import { TOTP, Secret } from "otpauth";
const cli = ["node_modules/supabase/dist/supabase.js"];
function run(...args) {
  return execFileSync(process.execPath, [...cli, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}
const status = run("status", "-o", "env");
const env = Object.fromEntries(
  [...status.matchAll(/^([A-Z_]+)="?([^"\r\n]+)"?$/gm)].map((m) => [
    m[1],
    m[2],
  ]),
);
if (!env.API_URL?.match(/^http:\/\/(127\.0\.0\.1|localhost):55421$/))
  throw Error("Démarrez la pile locale Benzart sur le port 55421.");
run("migration", "up", "--local");
fs.mkdirSync(".local", { recursive: true });
const configPath = ".local/access.json";
const credentials = fs.existsSync(configPath)
  ? JSON.parse(fs.readFileSync(configPath, "utf8"))
  : {};
const secret = () => randomBytes(28).toString("hex");
if (
  fs.existsSync(".env.local") &&
  !fs.readFileSync(".env.local", "utf8").startsWith("# Benzart local")
)
  throw Error(
    "Un fichier .env.local personnalisé existe. Conservez-le et configurez la démo dans une copie du dépôt.",
  );
credentials.sign ??= secret();
credentials.cron ??= secret();
const serviceKey = env.SERVICE_ROLE_KEY || env.SECRET_KEY;
const anon = env.ANON_KEY || env.PUBLISHABLE_KEY;
if (!serviceKey || !anon) throw Error("Clés locales indisponibles.");
fs.writeFileSync(
  ".env.local",
  [
    "# Benzart local",
    "SITE_URL=http://127.0.0.1:3000",
    "SITE_LIVE=false",
    "SUPABASE_URL=" + env.API_URL,
    "SUPABASE_ANON_KEY=" + anon,
    "SUPABASE_SERVICE_ROLE_KEY=" + serviceKey,
    "INTAKE_JWT=" + roleToken("benzart_intake", env.JWT_SECRET),
    "WORKER_JWT=" + roleToken("benzart_worker", env.JWT_SECRET),
    "SELECTION_SECRET=" + credentials.sign,
    "CRON_SECRET=" + credentials.cron,
    "MAILPIT_URL=http://127.0.0.1:55424",
    "ALERT_TO=atelier@example.test",
  ].join("\n") + "\n",
  { mode: 0o600 },
);
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(env.API_URL, serviceKey, options);
function check(r) {
  if (r.error) throw r.error;
  return r.data;
}
for (const m of models) {
  for (const im of m.config.images) {
    const r = await db.storage
      .from("catalogue")
      .upload(im.path, fs.readFileSync("supabase/demo/photos/" + im.path), {
        contentType: "image/webp",
        upsert: true,
      });
    check(r);
  }
  check(
    await db
      .from("models")
      .upsert(m, { onConflict: "id", ignoreDuplicates: true }),
  );
}
const settings = check(
  await db.from("site_settings").select("*").eq("id", 1).single(),
);
if (!settings.whatsapp)
  check(
    await db
      .from("site_settings")
      .update({ whatsapp: "+12025550142" })
      .eq("id", 1),
  );
const users = check(await db.auth.admin.listUsers()).users;
credentials.users ??= {};
for (const name of ["mohamed", "mehdi", "visiteur"]) {
  const email = name + "@example.test";
  const account = (credentials.users[name] ??= { email, password: secret() });
  fs.writeFileSync(configPath, JSON.stringify(credentials, null, 2), {
    mode: 0o600,
  });
  let user = users.find((u) => u.email === email);
  if (!user)
    user = check(
      await db.auth.admin.createUser({
        email,
        password: account.password,
        email_confirm: true,
      }),
    ).user;
  if (name === "visiteur") continue;
  check(
    await db
      .from("admin_members")
      .upsert({ user_id: user.id, active: true }, { ignoreDuplicates: true }),
  );
  const client = createClient(env.API_URL, anon, options);
  check(
    await client.auth.signInWithPassword({ email, password: account.password }),
  );
  if (!check(await client.auth.mfa.listFactors()).totp.length) {
    const f = check(
      await client.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Benzart local " + Date.now(),
      }),
    );
    account.secret = f.totp.secret;
    fs.writeFileSync(configPath, JSON.stringify(credentials, null, 2), {
      mode: 0o600,
    });
    check(
      await client.auth.mfa.challengeAndVerify({
        factorId: f.id,
        code: new TOTP({
          secret: Secret.fromBase32(account.secret),
        }).generate(),
      }),
    );
  }
}
console.log(
  "Catalogue de démonstration et comptes locaux prêts. npm run local:access affiche vos accès temporaires.",
);
