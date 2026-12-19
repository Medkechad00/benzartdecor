import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { resolve, join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { TOTP } from "otpauth";
import { keys, localContainer, ok, service } from "../tests/local.mjs";
import { localStack, loopback } from "./local-stack.mjs";

assert.ok(process.env.BENZART_RESTORE_WORKDIR, "Indiquez le dossier de la pile locale cible vide avec BENZART_RESTORE_WORKDIR.");
const targetDir = resolve(process.env.BENZART_RESTORE_WORKDIR);
const target = localStack(join(targetDir, "supabase/config.toml"));
assert.notEqual(target.container, localContainer, "La restauration exige une autre pile.");
const output = execFileSync(process.execPath, [
  "node_modules/supabase/dist/supabase.js", "status", "--workdir", targetDir, "-o", "env",
], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const env = Object.fromEntries([...output.matchAll(/^([A-Z_]+)="?([^"\r\n]+)"?$/gm)].map((match) => [match[1], match[2]]));
const targetApi = loopback(env.API_URL);
assert.equal(targetApi.port, target.apiPort);
assert.notEqual(targetApi.port, loopback(process.env.SUPABASE_URL).port);
const auth = { autoRefreshToken: false, persistSession: false };
const restored = createClient(targetApi.origin, env.SERVICE_ROLE_KEY, { auth });
const visitor = createClient(targetApi.origin, env.ANON_KEY, { auth });
const buckets = ["catalogue", "inspirations", "temporaires", "temoignages"];

const docker = (container, command, args, input) => execFileSync(
  "docker",
  ["exec", ...(input ? ["-i"] : []), container, command, ...args],
  { input, maxBuffer: 128 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"] },
);
const sql = (container, query) => docker(container, "psql", [
  "-XAt", "-U", "supabase_admin", "-d", "postgres", "-v", "ON_ERROR_STOP=1",
], query).toString().trim();
const versions = "select version from supabase_migrations.schema_migrations order by version;";
const migrations = sql(localContainer, versions);
assert.equal(sql(target.container, versions), migrations, "Appliquez les mêmes migrations sur la cible.");
assert.equal(sql(target.container, "select (select count(*) from auth.users) + (select count(*) from public.inquiries) + (select count(*) from public.models) + (select count(*) from storage.objects);"), "0",
  "La cible doit être fraîchement migrée, sans comptes, catalogue, demandes ni objets.");

const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const key = randomBytes(32);
function encrypt(bytes) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return { iv, tag: cipher.getAuthTag(), ciphertext };
}
function decrypt({ iv, tag, ciphertext }) {
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

const start = Date.now();
const authTables = ["auth.users", "auth.identities", "auth.mfa_factors"];
const tables = sql(localContainer, "select quote_ident(schemaname)||'.'||quote_ident(tablename) from pg_tables where schemaname in ('public','benzart') order by 1;")
  .split(/\r?\n/).concat(authTables);
const dump = encrypt(docker(localContainer, "pg_dump", [
  "-U", "supabase_admin", "-d", "postgres", "--format=custom", "--data-only",
  ...tables.flatMap((table) => ["--table=" + table]),
]));
const objects = [];
async function archiveObjects(bucket, prefix = "") {
  for (let offset = 0; ; offset += 100) {
    const files = ok(await service.storage.from(bucket).list(prefix, { limit: 100, offset }));
    for (const file of files) {
      const path = prefix ? prefix + "/" + file.name : file.name;
      if (!file.id) {
        await archiveObjects(bucket, path);
        continue;
      }
      const blob = ok(await service.storage.from(bucket).download(path));
      const bytes = Buffer.from(await blob.arrayBuffer());
      objects.push({ bucket, path, type: file.metadata?.mimetype || blob.type, hash: digest(bytes), archive: encrypt(bytes) });
    }
    if (files.length < 100) break;
  }
}
for (const bucket of buckets) await archiveObjects(bucket);

const restoreSql = docker(target.container, "pg_restore", [
  "--data-only", "--disable-triggers", "--no-owner", "--no-privileges", "--file=-",
], decrypt(dump));
sql(target.container, Buffer.concat([
  Buffer.from("begin;\ntruncate " + tables.join(", ") + " restart identity cascade;\n"),
  restoreSql,
  Buffer.from("\ncommit;\n"),
]));
const counts = tables.map((table) => "select '" + table + "', count(*) from " + table).join(" union all ") + " order by 1;";
assert.equal(sql(target.container, counts), sql(localContainer, counts), "Volumes PostgreSQL source et cible");
const financialTables = ['quote_acceptances','orders','payments','deposit_confirmations','atelier_events'];
const staffTables = ['admin_members', 'staff_invitations', 'staff_management_events'];
for (const table of [...financialTables, ...staffTables]) {
  const proof = `select md5(coalesce(jsonb_agg(to_jsonb(t) order by to_jsonb(t)::text)::text,'[]')) from public.${table} t;`;
  assert.equal(sql(target.container, proof), sql(localContainer, proof), 'Contenu métier restauré : '+table);
}

for (const object of objects) {
  const bucket = restored.storage.from(object.bucket);
  ok(await bucket.upload(object.path, decrypt(object.archive), { contentType: object.type, cacheControl: "0" }));
  const test = ok(await bucket.download(object.path));
  assert.equal(digest(Buffer.from(await test.arrayBuffer())), object.hash, object.bucket + "/" + object.path);
}

const byBucket = Object.fromEntries(buckets.map((bucket) => [bucket, objects.filter((object) => object.bucket === bucket).length]));
assert.equal(sql(target.container, "select count(*) from storage.objects;"), String(objects.length));
for (const relation of [
  "select count(*) from public.client_stories s cross join lateral unnest(s.photos) p where not exists(select from storage.objects o where o.bucket_id='temoignages' and o.name=s.id::text||'/'||p::text||'.webp');",
  "select count(*) from public.inspiration_images i where i.state='rattachee' and not exists(select from storage.objects o where o.bucket_id='inspirations' and o.name=i.private_path);",
  "select count(*) from (select inquiry_id from public.inquiry_events where new_status='acompte' group by inquiry_id having count(*)>1) d;",
  "select count(*) from public.orders o join public.quote_acceptances a on a.id=o.acceptance_id where a.inquiry_id<>o.inquiry_id or a.total_cents<>(a.frozen_quote->>'table_cents')::integer+(a.frozen_quote->>'delivery_cents')::integer;",
  "select count(*) from public.quote_acceptances a where (select coalesce(sum(p.amount_cents),0) from public.payments p where p.acceptance_id=a.id)>a.total_cents;",
  "select count(*) from public.deposit_confirmations c join public.orders o on o.id=c.order_id where c.acceptance_id<>o.acceptance_id;",
]) assert.equal(sql(target.container, relation), "0", relation);

const catalogue = ok(await visitor.from("models").select("config").eq("status", "publie").limit(1))[0];
assert.ok(catalogue, "Une fiche publiée est nécessaire à la recette.");
// Since 202612140001, even published bytes require application mediation.
// Check the restored anonymous projection, then the restrictive Storage policy.
const publicPath = catalogue.config.images[0].path;
const visibility = ok(await visitor.rpc('bz_catalogue_media_visibility',{p_path:publicPath}));
assert.ok(visibility.models.length || visibility.guide, 'Photo publiée autorisée par la projection restaurée');
assert.ok((await visitor.storage.from('catalogue').download(publicPath)).error, 'Lecture directe Storage interdite aussi pour une photo publiée');
for (const object of objects.filter((item) => item.bucket !== "catalogue")) {
  assert.ok((await visitor.storage.from(object.bucket).download(object.path)).error, "Objet privé " + object.bucket);
}
const account = keys.users.mohamed;
assert.equal(sql(target.container, 'select count(*) from auth.sessions;'), '0', 'Les anciennes sessions ne sont pas restaurées');
ok(await visitor.auth.signInWithPassword({ email: account.email, password: account.password }));
assert.equal(ok(await visitor.rpc("is_admin")), false);
assert.equal(ok(await visitor.rpc("can_manage_staff")), false);
const factor = ok(await visitor.auth.mfa.listFactors()).totp[0];
ok(await visitor.auth.mfa.challengeAndVerify({ factorId: factor.id, code: new TOTP({ secret: account.secret }).generate() }));
assert.equal(ok(await visitor.rpc("is_admin")), true);
assert.equal(ok(await visitor.rpc("can_manage_staff")), true);
assert.ok((await visitor.storage.from('catalogue').download(publicPath)).error, 'La session atelier passe aussi par la médiation applicative');

console.log(JSON.stringify({
  duration_s: (Date.now() - start) / 1000,
  migration: migrations.split(/\r?\n/).at(-1),
  tables: tables.length, objects: byBucket, hashes: objects.length,
  financial_tables_verified: financialTables.length,
  staff_tables_verified: staffTables.length,
  admin: "reconnexion TOTP dans la cible",
  worker: "arrêté dans la pile cible",
}, null, 2));
