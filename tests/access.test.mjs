import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { models } from "../supabase/demo/catalogue.mjs";
import { client, service, loginAs, api, ok, base, localContainer } from "./local.mjs";
test("Accès, prix, écriture atomique, photos, révocation et reprise de la messagerie", async (t) => {
  const admin = await loginAs("mehdi"),
    ordinary = await loginAs("visiteur"),
    anon = client();
  const source = models.find((model) => model.slug === "ronde-fumee");
  assert.ok(source);
  const id = randomUUID(),
    draftPath = id + ".webp",
    bytes = fs.readFileSync("supabase/demo/photos/ronde-fumee.webp");
  ok(
    await service.storage
      .from("catalogue")
      .upload(draftPath, bytes, { contentType: "image/webp" }),
  );
  const m = {
    ...source,
    id,
    slug: "recette-" + id,
    name: "Pièce de recette",
    version: 0,
    status: "brouillon",
    config: {
      ...source.config,
      images: [{ ...source.config.images[0], path: draftPath }],
    },
  };
  const created = [];
  t.after(async () => {
    ok(
      await service
        .from("admin_members")
        .update({ active: true })
        .eq("user_id", admin.id),
    );
    if (created.length)
      ok(await service.from("inquiries").delete().in("reference", created));
    await service.storage.from("catalogue").remove([draftPath]);
    await service.from("models").update({ status: "retire" }).eq("id", id);
  });
  assert.equal((await api("admin/modele", m, admin.token)).status, 200);
  const mobilePhoto = base + "/media/" + draftPath + "?mobile=720";
  assert.equal((await fetch(mobilePhoto)).status, 404);
  for (const actor of [anon, ordinary.db]) {
    assert.equal(
      ok(await actor.from("models").select("id").eq("id", id)).length,
      0,
    );
    assert.ok(
      (await actor.storage.from("catalogue").download(draftPath)).error,
    );
    const rows = await actor.from("inquiries").select("*");
    assert.ok(rows.error || !rows.data.length);
  }
  assert.ok(
    (await admin.db.storage.from("catalogue").download(draftPath)).error,
  );
  m.version = 1;
  m.status = "publie";
  assert.equal((await api("admin/modele", m, admin.token)).status, 200);
  assert.equal((await fetch(mobilePhoto)).status, 200);
  assert.ok((await anon.storage.from("catalogue").download(draftPath)).error);
  const sel = {
    id,
    finish: m.config.finish,
    dims: m.config.reference,
    duo: false,
  };
  const quote = async (s) => {
    const r = await api("estimation", s);
    assert.equal(r.status, 200);
    return r.json();
  };
  let q = await quote(sel);
  assert.ok(q.snapshot.price.min);
  assert.equal((await quote({ ...sel, dims: {} })).snapshot.price, null);
  const payload = {
    channel: "catalogue",
    key: randomUUID(),
    token: q.token,
    note: "Recette fictive",
    phone: "+12025550110",
    source: "direct",
    landing: "/",
  };
  m.version = 2;
  m.config.prices = m.config.prices.map((p) => ({ ...p, min: p.min + 100 }));
  assert.equal((await api("admin/modele", m, admin.token)).status, 200);
  assert.equal((await api("demande", payload)).status, 410);
  q = await quote(sel);
  payload.token = q.token;
  const before = ok(await service.from('inquiries').select('id'));
  const replay = await Promise.all([api('demande',payload),api('demande',payload)]);
  assert.deepEqual(replay.map(r=>r.status),[410,410]);
  assert.deepEqual(ok(await service.from('inquiries').select('id')),before);
  // Preserve coverage of archived catalogue requests without a public writer.
  const historical=ok(await service.from('inquiries').insert({channel:'catalogue',model_id:id,phone:payload.phone,note:payload.note,source:'direct',landing_path:'/',snapshot:{...q.snapshot,deliveryLabel:q.deliveryLabels.fr}}).select('reference').single());
  created.push(historical.reference);
  const row = ok(
    await admin.db
      .from("inquiries")
      .select("*")
      .eq("reference", created[0])
      .single(),
  );
  ok(await service.from('notification_outbox').insert({inquiry_id:row.id}));
  // This fixture must be claimed even when earlier browser runs left a backlog.
  // Change only its own outbox row; existing messages keep their order and dates.
  const oldest = ok(await service.from("notification_outbox")
    .select("created_at").order("created_at").limit(1));
  const first = oldest[0] ? Date.parse(oldest[0].created_at) : Date.now();
  ok(await service.from("notification_outbox").update({
    created_at: new Date(first - 1000).toISOString(),
  }).eq("inquiry_id", row.id));
  assert.ok(q.deliveryLabels.fr);
  assert.deepEqual(row.snapshot, { ...q.snapshot, deliveryLabel: q.deliveryLabels.fr });
  const change = (status, version) =>
    api("admin/statut", { id: row.id, status, version }, admin.token);
  assert.equal((await change("devis", 1)).status, 400);
  // A pre-existing historical status is preserved, never fabricated by the new UI.
  ok(await service.from('inquiries').update({status:'devis',version:2}).eq('id',row.id));
  const twice = await Promise.all([change("acompte", 2), change("acompte", 2)]);
  assert.deepEqual(
    twice.map((r) => r.status),
    [200, 200],
  );
  assert.equal(
    ok(
      await admin.db
        .from("inquiry_events")
        .select("id")
        .eq("inquiry_id", row.id)
        .eq("new_status", "acompte"),
    ).length,
    1,
  );
  const reserve = async () => {
    const r = await api("photo/reserver", {
      size: bytes.length,
      type: "image/webp",
    });
    assert.equal(r.status, 200);
    return {
      ticket: await r.json(),
      cookie: r.headers.get("set-cookie").split(";")[0],
    };
  };
  const receive = async (bytes) => {
    const { ticket, cookie } = await reserve();
    const r = await fetch(ticket.url, {
      method: "PUT",
      body: bytes,
      headers: { "Content-Type": "image/webp" },
    });
    assert.ok(r.ok);
    const checked = await api(
      "photo/valider",
      { ticket: ticket.ticket },
      null,
      { cookie },
    );
    return { checked, cookie, ticket };
  };
  assert.equal(
    (await api("photo/reserver", { size: 8388609, type: "image/webp" })).status,
    400,
  );
  assert.equal(
    (await receive(Buffer.from("fichier de recette"))).checked.status,
    400,
  );
  const photo = await receive(bytes);
  assert.equal(photo.checked.status, 200);
  const im = await photo.checked.json(),
    payloadImg = {
      channel: "inspiration",
      key: randomUUID(),
      phone: payload.phone,
      image: im.id,
      note: "Croquis fictif",
    };
  assert.equal((await api("demande", payloadImg)).status, 410);
  const good = await api("demande", payloadImg, null, { cookie: photo.cookie });
  assert.equal(good.status, 410);
  const archived=ok(await service.from('inquiries').insert({channel:'inspiration',phone:payload.phone,note:'Historical photo fixture',snapshot:{dimensions:null},source:'inconnue',landing_path:'/projet-sur-mesure/'}).select('id,reference').single());
  created.push(archived.reference);
  ok(await service.from('inspiration_images').update({inquiry_id:archived.id,state:'rattachee'}).eq('id',im.id));
  t.after(() => service.storage.from("inspirations").remove([im.path]));
  for (const actor of [anon, ordinary.db])
    assert.ok(
      (await actor.storage.from("inspirations").download(im.path)).error,
    );
  assert.equal(
    (await fetch(base + "/api/admin/image/?id=" + im.id)).status,
    401,
  );
  assert.equal(
    (
      await fetch(base + "/api/admin/image/?id=" + im.id, {
        headers: { cookie: "bd-access=" + ordinary.token },
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await fetch(base + "/api/admin/image/?id=" + im.id, {
        headers: { cookie: "bd-access=" + admin.token },
      })
    ).status,
    200,
  );
  const signed = ok(
    await service.storage.from("inspirations").createSignedUrl(im.path, 1),
  );
  await new Promise((r) => setTimeout(r, 2500));
  assert.ok(!(await fetch(signed.signedUrl)).ok);
  ok(
    await service
      .from("admin_members")
      .update({ active: false })
      .eq("user_id", admin.id),
  );
  assert.equal(
    (
      await fetch(base + "/api/admin/image/?id=" + im.id, {
        headers: { cookie: "bd-access=" + admin.token },
      })
    ).status,
    403,
  );
  assert.equal(
    ok(await admin.db.from("inquiries").select("*").eq("id", row.id)).length,
    0,
  );
  assert.ok(
    (await admin.db.storage.from("inspirations").download(im.path)).error,
  );
  assert.equal((await change("acompte", 2)).status, 403);
  ok(
    await service
      .from("admin_members")
      .update({ active: true })
      .eq("user_id", admin.id),
  );
  m.version = 3;
  m.status = "retire";
  m.name = "Nom modifié";
  assert.equal((await api("admin/modele", m, admin.token)).status, 200);
  assert.equal((await fetch(mobilePhoto)).status, 404);
  assert.equal((await fetch(base + "/media/" + draftPath)).status, 404);
  assert.equal((await api("demande", payload)).status, 410);
  assert.equal(
    ok(
      await admin.db
        .from("inquiries")
        .select("snapshot")
        .eq("id", row.id)
        .single(),
    ).snapshot.model,
    "Pièce de recette",
  );
  const headers = { authorization: "Bearer " + process.env.CRON_SECRET },
    mail = localContainer.replace("supabase_db_", "supabase_inbucket_");
  // Immediate delivery may already have sent this alert. Retry only this
  // fixture's outbox row to exercise provider failure and recovery deterministically.
  ok(await service.from("notification_outbox").update({
    state: "attente", next_attempt_at: new Date().toISOString(),
    lease_until: null, lease_token: null,
  }).eq("inquiry_id", row.id));
  execFileSync("docker", ["pause", mail], { stdio: "ignore" });
  try {
    const r = await fetch(base + "/api/maintenance/", { headers });
    assert.ok(r.ok);
    assert.ok((await r.json()).retry >= 1);
  } finally {
    execFileSync("docker", ["unpause", mail], { stdio: "ignore" });
  }
  const queue = ok(
    await service
      .from("notification_outbox")
      .select("*")
      .eq("inquiry_id", row.id)
      .single(),
  );
  assert.equal(queue.state, "attente");
  ok(
    await service
      .from("notification_outbox")
      .update({ next_attempt_at: new Date().toISOString() })
      .eq("id", queue.id),
  );
  assert.ok(
    (await (await fetch(base + "/api/maintenance/", { headers })).json())
      .sent >= 1,
  );
  assert.equal(
    ok(
      await service
        .from("notification_outbox")
        .select("state")
        .eq("id", queue.id)
        .single(),
    ).state,
    "envoyee",
  );
});
