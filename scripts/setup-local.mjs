import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { models } from "../supabase/demo/catalogue.mjs";
import { isDeepStrictEqual } from "node:util";
import { roleToken } from "./service-tokens.mjs";
import { localStack, loopback } from "./local-stack.mjs";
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
const stack = localStack();
if (!env.API_URL || loopback(env.API_URL).port !== stack.apiPort)
  throw Error("Démarrez la pile Supabase correspondant à supabase/config.toml.");
const mailbox = loopback(env.MAILPIT_URL || env.INBUCKET_URL).origin;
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
const reviewFonts = [
  ["Champagne & Limousines.ttf", "champagne-regular.ttf"],
  ["Champagne & Limousines Bold.ttf", "champagne-bold.ttf"],
];
const hasFonts = reviewFonts.every(([src]) => fs.existsSync(src));
if (hasFonts) {
  fs.mkdirSync("public/fonts", { recursive: true });
  for (const [src, dest] of reviewFonts)
    fs.copyFileSync(src, "public/fonts/" + dest);
}
fs.writeFileSync(
  ".env.local",
  [
    "# Benzart local",
    "SITE_URL=" + stack.site,
    "SITE_LIVE=false",
    "NEXT_PUBLIC_LICENSED_FONTS=" + hasFonts,
    "SUPABASE_URL=" + env.API_URL,
    "SUPABASE_ANON_KEY=" + anon,
    "SUPABASE_SERVICE_ROLE_KEY=" + serviceKey,
    "INTAKE_JWT=" + roleToken("benzart_intake", env.JWT_SECRET),
    "WORKER_JWT=" + roleToken("benzart_worker", env.JWT_SECRET),
    "SELECTION_SECRET=" + credentials.sign,
    "CRON_SECRET=" + credentials.cron,
    "MAILPIT_URL=" + mailbox,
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
// Reprendre les valeurs de la V1 seulement si les champs d’origine n’ont pas été modifiés.
const previousDemo = {
  "ronde-fumee": {
    description:
      "Le plateau rond réunit deux pièces de noyer autour d’une bande de résine sombre. Les pieds en épingle dégagent le dessous de la table.",
  },
  "rive-transparente": {
    description:
      "Une large pièce de noyer se prolonge dans la transparence de la résine. La lumière révèle le contour naturel du bois sur les deux bords du plateau.",
    dims: { longueur: 200, largeur: 95, hauteur: 75 },
    min: 850000,
    max: 1050000,
  },
  "bords-naturels": {
    description:
      "Le bord du plateau conserve la silhouette irrégulière de la pièce de bois.",
    dims: { longueur: 180, largeur: 90, hauteur: 75 },
    min: 650000,
    max: 810000,
  },
};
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
  const old = previousDemo[m.slug];
  {
    const row = check(
      await db.from("models").select("config,version").eq("id", m.id).single(),
    );
    const config = structuredClone(row.config);
    if (config.translations === undefined)
      config.translations = m.config.translations;
    const { sizeRule, ...referencePrice } = m.config.prices[0];
    const baseline = config.prices.find(({ sizeRule: _, ...p }) =>
      isDeepStrictEqual(p, referencePrice),
    );
    if (
      m.slug === "ronde-fumee" &&
      baseline &&
      config.prices.every((p) => p.demo) &&
      !config.prices.some((p) => p.dims.diametre === 85) &&
      isDeepStrictEqual(config.reference, m.config.reference)
    )
      config.prices.push(m.config.prices[1]);
    if (
      baseline &&
      baseline.sizeRule === undefined &&
      config.shape === m.config.shape
    )
      baseline.sizeRule = sizeRule;
    if (old && config.description === old.description)
      config.description = m.config.description;
    const p = config.prices[0];
    if (
      old?.dims &&
      config.prices.length === 1 &&
      p.demo &&
      p.min === old.min &&
      p.max === old.max &&
      isDeepStrictEqual(config.reference, old.dims) &&
      isDeepStrictEqual(p.dims, old.dims) &&
      p.finish === m.config.finish
    ) {
      config.reference = m.config.reference;
      config.prices = m.config.prices;
    }
    if (!isDeepStrictEqual(config, row.config))
      check(
        await db
          .from("models")
          .update({ config })
          .eq("id", m.id)
          .eq("version", row.version)
          .select("id")
          .single(),
      );
  }
}
const settings = check(
  await db.from("site_settings").select("*").eq("id", 1).single(),
);
if (!settings.whatsapp)
  check(
    await db
      .from("site_settings")
      .update({ whatsapp: "+212660203060" })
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
  check(await db.from("admin_members").update({ can_manage_staff: name === "mohamed" }).eq("user_id", user.id));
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
