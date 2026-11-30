import { execFileSync } from "node:child_process";
import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHash,
} from "node:crypto";
import assert from "node:assert/strict";
import { service, ok } from "../tests/local.mjs";
// Exercise only the explicitly named Benzart demo stack. No existing database or bucket is replaced.
const container = "supabase_db_benzart-decor-v1",
  db = "benzart_drill_" + randomBytes(6).toString("hex"),
  bucket = db.replaceAll("_", "-");
const run = (cmd, args, input) =>
  execFileSync(
    "docker",
    ["exec", ...(input ? ["-i"] : []), container, cmd, ...args],
    { input, maxBuffer: 128 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"] },
  );
const sum = (b) => createHash("sha256").update(b).digest("hex");
const key = randomBytes(32);
function archive(bytes) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return { iv, tag: cipher.getAuthTag(), ciphertext };
}
function recover(a) {
  const decipher = createDecipheriv("aes-256-gcm", key, a.iv);
  decipher.setAuthTag(a.tag);
  return Buffer.concat([decipher.update(a.ciphertext), decipher.final()]);
}
const start = Date.now(),
  objects = [];
const dump = archive(
  run("pg_dump", ["-U", "supabase_admin", "-Fc", "-d", "postgres"]),
);
async function archiveBucket(b, prefix = "") {
  for (let offset = 0; ; offset += 100) {
    const batch = ok(
      await service.storage.from(b).list(prefix, { limit: 100, offset }),
    );
    for (const f of batch) {
      const path = prefix ? prefix + "/" + f.name : f.name;
      if (!f.id) {
        await archiveBucket(b, path);
        continue;
      }
      const data = Buffer.from(
        await ok(await service.storage.from(b).download(path)).arrayBuffer(),
      );
      objects.push({
        bucket: b,
        path,
        hash: sum(data),
        archive: archive(data),
      });
    }
    if (batch.length < 100) break;
  }
}
for (const bucketName of [
  "catalogue",
  "inspirations",
  "temporaires",
  "temoignages",
])
  await archiveBucket(bucketName);
const psql = (db, query) =>
  run("psql", ["-U", "supabase_admin", "-At", "-d", db, "-c", query])
    .toString()
    .trim();
run("createdb", ["-U", "supabase_admin", "--template=template0", db]);
let madeBucket = false;
try {
  run(
    "pg_restore",
    ["-U", "supabase_admin", "--exit-on-error", "-d", db],
    recover(dump),
  );
  ok(await service.storage.createBucket(bucket, { public: false }));
  madeBucket = true;
  for (const f of objects) {
    const path = f.bucket + "/" + f.path;
    ok(
      await service.storage.from(bucket).upload(path, recover(f.archive), {
        contentType: "application/octet-stream",
      }),
    );
    const check = ok(await service.storage.from(bucket).download(path));
    assert.equal(sum(Buffer.from(await check.arrayBuffer())), f.hash);
  }
  for (const table of [
    "public.models",
    "public.client_stories",
    "public.inquiries",
    "public.inspiration_images",
    "auth.users",
    "auth.mfa_factors",
    "benzart.submission_keys",
    "public.inquiry_events",
    "public.notification_outbox",
  ]) {
    assert.equal(
      psql(db, "select count(*) from " + table),
      psql("postgres", "select count(*) from " + table),
    );
  }
  assert.equal(
    psql(
      db,
      "select count(*) from public.client_stories s cross join lateral unnest(s.photos) p where not exists(select from storage.objects o where o.bucket_id='temoignages' and o.name=s.id::text||'/'||p::text||'.webp')",
    ),
    "0",
  );
  assert.equal(
    psql(
      db,
      "select count(*) from public.inspiration_images i where i.state='rattachee' and not exists(select from storage.objects o where o.bucket_id='inspirations' and o.name=i.private_path)",
    ),
    "0",
  );
  assert.equal(
    psql(
      db,
      "select count(*) from (select inquiry_id from public.inquiry_events where new_status='acompte' group by inquiry_id having count(*)>1) d",
    ),
    "0",
  );
  console.log(
    JSON.stringify({
      duration_s: (Date.now() - start) / 1000,
      objects: objects.length,
      database: "restaurée dans une base isolée",
      sha256: "tous vérifiés",
      alerts: "worker non démarré sur la copie",
    }),
  );
} finally {
  if (madeBucket) {
    for (const f of objects)
      await service.storage.from(bucket).remove([f.bucket + "/" + f.path]);
    ok(await service.storage.deleteBucket(bucket));
  }
  run("dropdb", ["-U", "supabase_admin", db]);
}
