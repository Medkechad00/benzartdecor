import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { TOTP } from "otpauth";
import { api, base, client, localContainer, loginAs, ok, service } from "./local.mjs";

const photo = readFileSync("supabase/demo/photos/ronde-fumee.webp");
const upload = (db, bucket, path) => db.storage.from(bucket).upload(path, photo, { contentType: "image/webp" });

function expectAccess(result, allowed, diagnostic) {
  const outcome = result.error ? "refus" : Array.isArray(result.data) && !result.data.length ? "vide" : "autorisé";
  assert.equal(outcome === "autorisé", allowed, diagnostic + " · " + outcome + (result.error ? " " + result.error.message : ""));
  return outcome;
}

test("Matrice des sessions et rôles sur les données fictives et les quatre buckets", async () => {
  const id = randomUUID();
  const imageId = randomUUID();
  const expiredId = randomUUID();
  const email = "audit-" + id + "@example.test";
  const password = randomUUID();
  const privatePath = imageId + ".webp";
  const oldPath = expiredId + ".webp";
  const rows = {
    catalogue: [id + ".webp"],
    inspirations: [privatePath, oldPath],
    temporaires: [imageId, expiredId],
    temoignages: [id + "/" + imageId + ".webp"],
  };
  const user = ok(await service.auth.admin.createUser({ email, password, email_confirm: true })).user;
  const note = "Recette de droits " + id;
  try {
    ok(await service.from("admin_members").insert({ user_id: user.id }));
    const session = client();
    const passwordToken = ok(await session.auth.signInWithPassword({ email, password })).session.access_token;
    const factor = ok(await session.auth.mfa.enroll({ factorType: "totp" }));
    const verified = ok(await session.auth.mfa.challengeAndVerify({
      factorId: factor.id, code: new TOTP({ secret: factor.totp.secret }).generate(),
    }));
    const staff = client(undefined, verified.access_token);
    const { db: ordinary, token: ordinaryToken } = await loginAs("visiteur");
    const published = ok(await service.from("models").select("id,config").eq("status", "publie").order("id").limit(1).single());
    const publicPath = published.config.images[0].path;
    for (const [bucket, paths] of Object.entries(rows)) {
      for (const path of paths) ok(await upload(service, bucket, path));
    }
    ok(await service.from("inquiries").insert({
      id, channel: "whatsapp", phone: "+12025550164", source: "inconnue", landing_path: "/", snapshot: {}, note,
    }));
    ok(await service.from("notification_outbox").insert({ inquiry_id: id }));
    ok(await service.from("inspiration_images").insert([
      { id: imageId, owner_hash: id, private_path: privatePath, state: "rattachee", inquiry_id: id, expires_at: new Date(Date.now() + 900000).toISOString() },
      { id: expiredId, owner_hash: id, private_path: oldPath, expires_at: new Date(Date.now() - 4 * 3600000).toISOString() },
    ], { defaultToNull: false }));
    ok(await service.from("guides").insert({ id }));
    const { published: guideExample } = ok(await service.from("guide_translations").select("published")
      .eq("language", "fr").not("published", "is", null).limit(1).single());
    const privateGuide = { ...guideExample, title: note };
    ok(await service.from("guide_translations").insert([
      { guide_id: id, language: "en", slug: "audit-en-" + id, draft: privateGuide },
      { guide_id: id, language: "fr", slug: "audit-fr-" + id, slug_locked: true, draft: privateGuide, published: { ...guideExample, title: "Exemple fictif" } },
    ], { defaultToNull: false }));
    const draft = { p_inquiry: id, p_expected: 0, p_detail: note, p_schedule: "Recette", p_table: 700000, p_delivery: 0, p_paper: { fixture: true },p_deposit:{mode:'percent',basisPoints:3000} };
    assert.equal(ok(await staff.rpc("save_atelier_quote", draft))[0].finalized_number, 1);
    const followId=randomUUID();
    ok(await service.from('quote_dispatches').insert({id:randomUUID(),inquiry_id:id,quote_number:1,sent_on:'2026-12-18',created_by:user.id,created_by_name:'Fixture de droits'}));
    ok(await service.from('follow_ups').insert({id:followId,inquiry_id:id,due_on:'2026-12-18',assigned_to:user.id,assigned_name:'Fixture de droits',created_by:user.id}));
    const settings = ok(await service.from("site_settings").select("*").single());
    const faq = ok(await service.from("order_content").select("version").eq("slot", "faq").single());
    const contact = { p_version: settings.version, p_phone: settings.whatsapp, p_email: settings.email, p_instagram: settings.instagram, p_pinterest: settings.pinterest };
    const report = {};

    async function verifyHuman(label, db, token, allowed) {
      assert.equal(ok(await db.rpc("is_admin")), allowed, label);
      const observed = { admin: allowed };
      const reads = [
        ["demandes", db.from("inquiries").select("id").eq("id", id)],
        ["file_alertes", db.from("notification_outbox").select("id").eq("inquiry_id", id)],
        ["devis_brouillon", db.from("inquiry_quote_drafts").select("inquiry_id").eq("inquiry_id", id)],
        ["devis_final", db.from("inquiry_quote_versions").select("inquiry_id").eq("inquiry_id", id)],
        ['envois_devis',db.from('quote_dispatches').select('id').eq('inquiry_id',id)],
        ['relances',db.from('follow_ups').select('id').eq('inquiry_id',id)],
        ["guide_interne", db.from("guides").select("id").eq("id", id)],
        ["guide_brouillon", db.from("guide_translations").select("draft").eq("guide_id", id).eq("language", "en")],
        ["placements_guides", db.from("guide_placements").select("id")],
        ["FAQ_interne", db.from("order_content").select("version").eq("slot", "faq")],
        ["conditions_internes", db.from("order_content").select("version").eq("slot", "conditions")],
        ["ordre_catalogue", db.from("catalogue_display").select("slot")],
      ];
      for (const [resource, query] of reads) observed[resource] = expectAccess(await query, allowed, label + " " + resource);
      assert.equal(ok(await db.from("published_guides").select("language,content").eq("id", id))[0]?.content.title, "Exemple fictif", label);
      assert.deepEqual(ok(await db.from("published_guides").select("language").eq("id", id)), [{ language: "fr" }], label);
      expectAccess(await db.from("site_settings").select("whatsapp").eq("id", 1), true, label + " contacts publics");
      expectAccess(await db.from("admin_members").update({ active: true }).eq("user_id", user.id).select("user_id"), false, label + " attribution de rôle");
      expectAccess(await db.from("inquiries").update({ note }).eq("id", id).select("id"), false, label + " écriture directe d’une demande");
      expectAccess(await db.from("inquiry_quote_versions").update({ detail: note }).eq("inquiry_id", id).select("number"), false, label + " réécriture d’un devis finalisé");
      expectAccess(await db.rpc("record_contact", { p_id: id, p_version: 1 }), allowed, label + " suivi de demande");
      expectAccess(await db.rpc("save_atelier_quote", { ...draft, p_expected: 1, p_paper: null }), allowed, label + " écrire le brouillon de devis");
      expectAccess(await db.from('follow_ups').update({note:'forged'}).eq('id',followId).select('id'),false,label+' écriture directe relance');
      expectAccess(await db.rpc('save_inquiry_quote',{p_inquiry:id,p_expected:1,p_detail:note,p_schedule:'Recette',p_table:700000,p_delivery:0,p_paper:null}),false,label+' ancien chemin devis fermé');
      expectAccess(await db.from("guide_translations").update({ draft: privateGuide }).eq("guide_id", id).select("language"), allowed, label + " écrire le brouillon du guide");
      expectAccess(await db.from("order_content").update({ version: faq.version }).eq("slot", "faq").eq("version", faq.version).select("slot"), allowed, label + " écrire la FAQ");
      expectAccess(await db.rpc("save_contacts", contact), allowed, label + " écrire les réglages");
      expectAccess(await db.rpc("claim_alerts", { p_batch: 0 }), false, label + " traitement réservé au worker");
      const files = [
        ["catalogue", publicPath, false],
        ["catalogue", rows.catalogue[0], false],
        ["inspirations", privatePath, false],
        ["temporaires", imageId, false],
        ["temoignages", rows.temoignages[0], false],
      ];
      for (const [bucket, path, expected] of files) {
        observed[bucket + (path === publicPath ? "_public" : "_privé")] = expectAccess(await db.storage.from(bucket).download(path), expected, label + " Storage " + bucket);
      }
      for (const bucket of Object.keys(rows)) {
        const path = "refus-" + id + ".webp";
        const result = await upload(db, bucket, path);
        if (!result.error) await service.storage.from(bucket).remove([path]);
        expectAccess(result, false, label + " écriture Storage " + bucket);
      }
      // The before-migration run records the installed policies without a Next server.
      if (process.env.BENZART_TEST_DASHBOARD !== "false") {
        const headers = token ? { cookie: "bd-access=" + token } : {};
        const dashboard = await fetch(base + "/dashboard/reglages/commande/", { headers, redirect: "manual" });
        assert.equal(dashboard.status, allowed ? 200 : 307, label + " dashboard");
        assert.match(dashboard.headers.get("cache-control") || "", /no-store/);
        const mutation = await api("admin/recherche", { phone: "+12025550164" }, token);
        assert.equal(mutation.status, allowed ? 200 : token ? 403 : 401, label + " API atelier");
        const image = await fetch(base + "/api/admin/image/?id=" + imageId, { headers });
        assert.equal(image.status, allowed ? 200 : token ? 403 : 401, label + " proxy inspiration");
        const media = await fetch(base + "/api/admin/media/?path=" + rows.catalogue[0], { headers });
        assert.equal(media.status, allowed ? 200 : token ? 403 : 401, label + " proxy catalogue privé");
        assert.match(media.headers.get("cache-control") || "", /no-store/);
        await Promise.all([dashboard.body?.cancel(), mutation.body?.cancel(), image.body?.cancel(), media.body?.cancel()]);
      }
      report[label] = observed;
    }

    await verifyHuman("visiteur", client(), undefined, false);
    await verifyHuman("compte_ordinaire", ordinary, ordinaryToken, false);
    await verifyHuman("atelier_AAL1", client(undefined, passwordToken), passwordToken, false);
    await verifyHuman("admin_AAL2", staff, verified.access_token, true);
    ok(await service.from("admin_members").update({ active: false }).eq("user_id", user.id));
    assert.equal(ok(await staff.auth.getUser(verified.access_token)).user.id, user.id, "session Auth encore ouverte");
    await verifyHuman("admin_révoqué", staff, verified.access_token, false);
    if (process.env.BENZART_TEST_DASHBOARD !== "false") {
      assert.equal((await api("deconnexion", {}, verified.access_token)).status, 200);
      assert.ok((await client().auth.refreshSession({ refresh_token: verified.refresh_token })).error);
    }

    const worker = client(undefined, process.env.WORKER_JWT);
    const intake = client(undefined, process.env.INTAKE_JWT);
    for (const [label, db] of [["worker", worker], ["intake", intake]]) {
      for (const resource of ["inquiries", "inquiry_quote_drafts", "inquiry_quote_versions", "quote_dispatches","follow_ups","guide_translations", "order_content", "site_settings"]) {
        expectAccess(await db.from(resource).select("*").limit(1), false, label + " " + resource);
      }
      for (const [bucket, paths] of Object.entries(rows)) {
        expectAccess(await db.storage.from(bucket).download(paths[0]), false, label + " Storage " + bucket);
      }
      expectAccess(await db.storage.from("catalogue").download(publicPath), false, label + " catalogue publié");
    }
    const quota = { p_bucket: "test-permissions-" + id, p_limit: 3, p_seconds: 10 };
    assert.equal(ok(await intake.rpc("take_quota", quota)), true);
    assert.ok((await worker.rpc("take_quota", quota)).error);
    assert.equal(ok(await intake.rpc("submission_result", { p_key: id, p_digest: note })), null);
    assert.ok((await worker.rpc("submission_result", { p_key: id, p_digest: note })).error);
    assert.ok((await intake.rpc("claim_alerts", { p_batch: 0 })).error);
    assert.deepEqual(ok(await worker.rpc("claim_alerts", { p_batch: 0 })), []);
    assert.ok((await worker.from("notification_outbox").select("inquiry_id").limit(1)).error);
    expectAccess(await worker.storage.from("inspirations").download(oldPath), true, "worker inspiration échue");
    expectAccess(await worker.storage.from("temporaires").download(expiredId), true, "worker temporaire expiré");
    ok(await worker.storage.from("inspirations").remove([oldPath]));
    ok(await worker.storage.from("temporaires").remove([expiredId]));
    assert.ok((await service.storage.from("inspirations").download(oldPath)).error);
    assert.ok((await service.storage.from("temporaires").download(expiredId)).error);
    console.log(JSON.stringify(report, null, 2));
  } finally {
    for (const [bucket, paths] of Object.entries(rows)) ok(await service.storage.from(bucket).remove(paths));
    ok(await service.from("inspiration_images").delete().in("id", [imageId, expiredId]));
    ok(await service.from("inquiries").delete().eq("id", id));
    ok(await service.from("guides").delete().eq("id", id));
    ok(await service.auth.admin.deleteUser(user.id));
  }
});

test("La projection publique retire les brouillons FAQ et les champs internes", async () => {
  const published = ok(await client().from("published_order_content").select("*").order("slot"));
  assert.deepEqual(published.map(({ slot }) => slot), ["conditions", "faq"]);
  assert.ok(published.every((row) => Object.keys(row).sort().join(",") === "payload,slot"));
  assert.ok((await client().from("published_order_content").update({ payload: {} }).eq("slot", "faq")).error);

  const sql = `
begin;
update public.order_content
set payload = jsonb_set(payload, '{entries}', (payload->'entries') || '[
  {"id":"recette-non-placee","copy":{"fr":{"question":"NON_PLACEE","answer":"NON_PLACEE"}}},
  {"id":"recette-placee","copy":{"fr":{"question":"VISIBLE_FR","answer":"VISIBLE_FR","memo":"INTERNE"},
    "ar":{"question":"AR_INCOMPLETE","answer":""},"en":{"question":"EN_INCOMPLETE"}}}]
'::jsonb) || '{"memo":"INTERNE","futurePrivateSettings":{"note":"INTERNE"}}'::jsonb
where slot = 'faq';
update public.order_content
set payload = jsonb_set(payload, '{groups,home}', (payload#>'{groups,home}') || '"recette-placee"'::jsonb)
where slot = 'faq';
update public.order_content set payload = payload || '{"memo":"INTERNE"}'::jsonb where slot = 'conditions';
set local role anon;
do $$
declare document jsonb;
begin
  select payload into strict document from public.published_order_content where slot='faq';
  if document::text ~ 'NON_PLACEE|AR_INCOMPLETE|EN_INCOMPLETE|INTERNE'
    or document::text not like '%VISIBLE_FR%'
    or not (document#>'{groups,home}') ? 'recette-placee' then
    raise exception 'projection FAQ invalide';
  end if;
  if (select payload ? 'memo' from public.published_order_content where slot='conditions') then
    raise exception 'champ des conditions non public exposé';
  end if;
end $$;
rollback;
`;
  execFileSync("docker", ["exec", "-i", localContainer, "psql", "-Xq", "-U", "postgres", "-v", "ON_ERROR_STOP=1"],
    { input: sql, stdio: ["pipe", "pipe", "pipe"] });
});
