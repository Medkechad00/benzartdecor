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
    !(await admin.db.storage.from("catalogue").download(draftPath)).error,
  );
  m.version = 1;
  m.status = "publie";
  assert.equal((await api("admin/modele", m, admin.token)).status, 200);
  assert.equal((await fetch(mobilePhoto)).status, 200);
  assert.equal(
    (await anon.storage.from("catalogue").download(draftPath)).error,
    null,
  );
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
  assert.equal((await api("demande", payload)).status, 409);
  q = await quote(sel);
  payload.token = q.token;
  const replay = await Promise.all([
    api("demande", payload),
    api("demande", payload),
  ]);
  assert.deepEqual(
    replay.map((r) => r.status),
    [200, 200],
  );
  const refs = await Promise.all(replay.map((r) => r.json()));
  assert.equal(refs[0].reference, refs[1].reference);
  created.push(refs[0].reference);
  assert.equal(
    (await api("demande", { ...payload, note: "Autre contenu" })).status,
    409,
  );
  const second = await (
    await api("demande", { ...payload, key: randomUUID() })
  ).json();
  assert.notEqual(second.reference, created[0]);
  created.push(second.reference);
  const row = ok(
    await admin.db
      .from("inquiries")
      .select("*")
      .eq("reference", created[0])
      .single(),
  );
  assert.ok(q.deliveryLabels.fr);
  assert.deepEqual(row.snapshot, { ...q.snapshot, deliveryLabel: q.deliveryLabels.fr });
  assert.equal(row.last_contact_at, row.created_at, "Sans échange, le compteur part de la demande");
  const change = (status, version) =>
    api("admin/statut", { id: row.id, status, version }, admin.token);
  assert.equal((await change("devis", 1)).status, 200);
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
  assert.equal((await api("demande", payloadImg)).status, 400);
  const good = await api("demande", payloadImg, null, { cookie: photo.cookie });
  assert.equal(good.status, 200);
  created.push((await good.json()).reference);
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
    await admin.db.storage.from("inspirations").createSignedUrl(im.path, 1),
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
  assert.equal((await api("demande", payload)).status, 200);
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
  assert.equal(queue.attempts, 1);
  assert.ok(Date.parse(queue.next_attempt_at) > Date.now());
  ok(
    await service
      .from("notification_outbox")
      .update({ next_attempt_at: new Date().toISOString() })
      .eq("id", queue.id),
  );
  const concurrent = await Promise.all(Array.from({ length: 2 }, async () => {
    const response = await fetch(base + "/api/maintenance/", { headers });
    assert.equal(response.status, 200);
    return response.json();
  }));
  assert.ok(concurrent.some((pass) => pass.sent >= 1));
  assert.equal((await (await fetch(base + "/api/maintenance/", { headers })).json()).sent, 0);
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
  const mailbox = process.env.MAILPIT_URL;
  const search = new URL("/api/v1/search", mailbox);
  search.searchParams.set("query", "subject:" + row.reference);
  const { messages } = await (await fetch(search)).json();
  assert.equal(messages.length, 1);
  assert.equal(messages[0].MessageID, "inquiry-" + queue.id + "@example.test");
  const message = await (await fetch(new URL("/api/v1/message/" + messages[0].ID, mailbox))).json();
  assert.equal(message.Subject, row.reference);
  assert.deepEqual(message.To.map(({ Address }) => Address), [process.env.ALERT_TO]);
  assert.equal(message.Text.replaceAll("\r\n", "\n").trim(),
    row.reference + "\n" + base + "/dashboard/demandes/" + row.reference + "/");
});
