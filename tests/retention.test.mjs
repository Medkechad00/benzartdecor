import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { api, base, client, localContainer, loginAs, ok, service } from "./local.mjs";
import scheduledMaintenance, { config } from "../netlify/functions/maintenance.mjs";

function sql(input) {
  return execFileSync("docker", [
    "exec", "-i", localContainer, "psql", "-X", "-v", "ON_ERROR_STOP=1", "-U", "postgres",
  ], { input, stdio: ["pipe", "pipe", "pipe"] });
}

test("Les rôles techniques ne lisent pas les coordonnées des clients", async () => {
  for (const key of ["INTAKE_JWT", "WORKER_JWT"]) {
    const db = client(undefined, process.env[key]);
    assert.ok((await db.from("inquiries").select("phone")).error);
  }
  const worker = client(undefined, process.env.WORKER_JWT);
  assert.ok(
    (
      await worker.rpc("take_quota", {
        p_bucket: "test",
        p_limit: 1,
        p_seconds: 1,
      })
    ).error,
  );
  assert.ok(
    (
      await client(undefined, process.env.INTAKE_JWT).rpc("claim_alerts", {
        p_batch: 0,
      })
    ).error,
  );
  for (const db of [client(), client(undefined, process.env.INTAKE_JWT)]) {
    assert.ok((await db.rpc("preview_prospect_purges")).error);
  }
});
test("Le relevé et la purge sélectionnent le même dossier à exactement 90 jours", () => {
  sql(`
 begin;
 do $$ declare old_id uuid; fresh_id uuid;
 begin
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,created_at,last_contact_at)
 values('whatsapp','+12025550161','{}','inconnue','/',now()-interval '90 days',now()-interval '90 days') returning id into old_id;
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,created_at,last_contact_at)
 values('whatsapp','+12025550161','{}','inconnue','/',now()-interval '90 days'+interval '1 second',now()-interval '90 days'+interval '1 second') returning id into fresh_id;
 if not exists(select from jsonb_array_elements(public.preview_prospect_purges()->'requests') q where q->>'id'=old_id::text) then
   raise exception 'échéance absente du relevé';
 end if;
 perform public.collect_prospect_purges();
 if exists(select from public.inquiries where id=old_id) or not exists(select from public.inquiries where id=fresh_id) then
   raise exception 'seuil de purge incorrect';
 end if;
 end $$;
 rollback;
 `);
});

test("Le relevé recense les devis et photos échus et exclut les dossiers protégés", async (t) => {
  const { db: staff, token } = await loginAs("mohamed");
  const { token: beforeTotp } = await loginAs("mohamed", { totp: false });
  const fixtures = ["expired", "recentExchange", "deposit", "preserve", "dispute"];
  const ids = Object.fromEntries(fixtures.map((key) => [key, randomUUID()]));
  const images = Object.fromEntries(fixtures.map((key) => [key, randomUUID()]));
  const photoPath = (key) => images[key] + ".webp";
  const storage = service.storage.from("inspirations");
  const oldDate = new Date(Date.now() - 95 * 86400_000).toISOString();
  t.after(async () => {
    ok(await storage.remove(fixtures.map(photoPath)));
    ok(await service.from("inquiries").delete().in("id", Object.values(ids)));
  });
  ok(await service.from("inquiries").insert(fixtures.map((key) => ({
    id: ids[key], channel: "inspiration", phone: "+12025550161", note: "Note fictive à ne pas exporter",
    snapshot: { dimensions: null }, source: "inconnue", landing_path: "/",
    created_at: oldDate, last_contact_at: oldDate, status: key === "deposit" ? "acompte" : "nouvelle",
    deposit_received_at: key === "deposit" ? oldDate : null,
  }))));
  const bytes = await sharp({ create: { width: 4, height: 4, channels: 3, background: "white" } }).webp().toBuffer();
  for (const key of fixtures) ok(await storage.upload(photoPath(key), bytes, { contentType: "image/webp" }));
  ok(await service.from("inspiration_images").insert(fixtures.map((key) => ({
    id: images[key], owner_hash: "synthetique", private_path: photoPath(key), state: "rattachee", inquiry_id: ids[key],
  }))));
  for (const key of fixtures) {
    ok(await staff.rpc("save_inquiry_quote", {
      p_inquiry: ids[key], p_expected: 0, p_detail: "Recette", p_schedule: "Recette",
      p_table: 700000, p_delivery: 0, p_paper: { fixture: true },
    }));
  }
  const hold = { id: ids.preserve, version: 1, preserve: true, disputed: false };
  assert.equal((await api("admin/conservation", hold)).status, 401);
  assert.equal((await api("admin/conservation", hold, beforeTotp)).status, 403);
  assert.equal((await api("admin/conservation", hold, token)).status, 200);
  assert.equal((await api("admin/conservation", hold, token)).status, 409);
  assert.equal((await api("admin/conservation", { ...hold, id: ids.dispute, preserve: false, disputed: true }, token)).status, 200);
  assert.equal((await api("admin/echange", { id: ids.recentExchange, version: 1 }, token)).status, 200);
  assert.equal((await api("admin/statut", { id: ids.expired, version: 1, status: "devis" }, token)).status, 200);

  const path = base + "/api/maintenance/?preview=purge";
  assert.equal((await fetch(path)).status, 403);
  const response = await fetch(path, { headers: { authorization: "Bearer " + process.env.CRON_SECRET } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  const report = await response.json();
  assert.equal(report.eligible, 1);
  assert.equal(report.requests.length, 1);
  const [expired] = report.requests;
  assert.equal(expired.id, ids.expired);
  assert.equal(new Date(expired.lastContactAt).toISOString(), oldDate, "Le statut devis n’est pas un échange effectif");
  assert.deepEqual(expired.quoteVersions, [1]);
  assert.equal(expired.quoteDraft, true);
  assert.deepEqual(expired.photos, [{
    id: images.expired, bucket: "inspirations", path: photoPath("expired"), present: true,
  }]);
  assert.doesNotMatch(JSON.stringify(report), /12025550161|Note fictive/);
  assert.equal(ok(await service.from("inquiries").select("id").in("id", Object.values(ids))).length, fixtures.length);
  assert.equal(ok(await service.from("inquiry_quote_versions").select("number").in("inquiry_id", Object.values(ids))).length, fixtures.length);
  for (const key of fixtures) ok(await storage.download(photoPath(key)));

  sql(`
    begin;
    select public.collect_prospect_purges();
    do $$ begin
      if exists(select from public.inquiries where id='${ids.expired}')
        or exists(select from public.inquiry_quote_drafts where inquiry_id='${ids.expired}')
        or exists(select from public.inquiry_quote_versions where inquiry_id='${ids.expired}')
        or exists(select from public.inspiration_images where inquiry_id='${ids.expired}')
        or not exists(select from benzart.object_purges where path='${photoPath("expired")}')
      then raise exception 'cascade ou file Storage incorrecte'; end if;
      if (select count(*) from public.inquiry_quote_versions where inquiry_id in (
        '${ids.recentExchange}', '${ids.deposit}', '${ids.preserve}', '${ids.dispute}'))<>4
        or (select count(*) from public.inspiration_images where inquiry_id in (
          '${ids.recentExchange}', '${ids.deposit}', '${ids.preserve}', '${ids.dispute}'))<>4
      then raise exception 'dossier protégé supprimé'; end if;
    end $$;
    rollback;
  `);
  fs.mkdirSync("test-results", { recursive: true });
  fs.writeFileSync("test-results/releve-purge-fictif.json", JSON.stringify({
    ...report, excludedFixtures: ["recentExchange", "deposit", "preserve", "dispute"],
    storageObjectsVerified: fixtures.length, deletionSimulationRolledBack: true,
  }, null, 2) + "\n");
});

test("Une tentative incertaine hors fenêtre ne peut pas être renvoyée automatiquement", () => {
  sql(`
    begin;
    do $$ declare req uuid; alert uuid;
    begin
      insert into public.inquiries(channel,phone,snapshot,source,landing_path)
        values('whatsapp','+12025550161','{}','inconnue','/') returning id into req;
      insert into public.notification_outbox(inquiry_id, attempts, first_attempt_at, lease_until)
        values(req,1,now()-interval '24 hours',now()+interval '1 minute') returning id into alert;
      if exists(select from public.claim_alerts(6) c where c.id=alert) then
        raise exception 'nouvelle tentative malgré le bail';
      end if;
      update public.notification_outbox set lease_until=now()-interval '1 second' where id=alert;
      if exists(select from public.claim_alerts(6) c where c.id=alert) then
        raise exception 'double envoi possible après échéance';
      end if;
      if not exists(select from public.notification_outbox where id=alert and state='a_verifier' and attempts=1) then
        raise exception 'la tentative incertaine doit être signalée';
      end if;
    end $$;
    rollback;
  `);
});

test("Le déclencheur Netlify appelle la maintenance avec le secret et sans redirection", async (t) => {
  assert.equal(config.schedule, "*/5 * * * *");
  const before = { CRON_SECRET: process.env.CRON_SECRET, SITE_URL: process.env.SITE_URL };
  t.after(() => Object.assign(process.env, before));
  process.env.SITE_URL = "https://exemple.invalid";
  delete process.env.CRON_SECRET;
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 200 }));
  assert.equal((await scheduledMaintenance()).status, 204);
  assert.equal(fetch.mock.callCount(), 0);
  process.env.CRON_SECRET = "jeton-fictif";
  assert.equal((await scheduledMaintenance()).status, 204);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url.href, "https://exemple.invalid/api/maintenance/?scheduled=netlify");
  assert.equal(options.headers.authorization, "Bearer jeton-fictif");
  assert.equal(options.redirect, "error");
});
test("Le build navigateur exclut les secrets de réception, de gestion et de messagerie", () => {
  const files = fs
    .readdirSync(".next/static", { recursive: true })
    .filter((p) => String(p).endsWith(".js"));
  assert.ok(files.length);
  const names = [
    "SUPABASE_SERVICE_ROLE_KEY",
    "INTAKE_JWT",
    "WORKER_JWT",
    "CRON_SECRET",
    "SELECTION_SECRET",
    "RESEND_API_KEY",
  ];
  for (const p of files) {
    const js = fs.readFileSync(".next/static/" + p, "utf8");
    for (const k of names)
      if (process.env[k])
        assert.ok(!js.includes(process.env[k]), k + " exposé");
  }
});
