import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { api, client, localContainer, ok, service } from "./local.mjs";

const sql = (statement) => execFileSync("docker", [
  "exec", localContainer, "psql", "-XAt", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-c", statement,
], { encoding: "utf8" }).trim();

test("Fenêtres atomiques séparées et purge réservée au worker", async () => {
  const intake = client(undefined, process.env.INTAKE_JWT);
  const worker = client(undefined, process.env.WORKER_JWT);
  const key = randomUUID();
  const old = randomUUID();
  const short = randomUUID();
  sql("insert into benzart.rate_windows values ('" + old + "', 1, now()-interval '2 hours')");
  try {
    const take = (p_bucket, p_limit, p_seconds) => intake.rpc("take_request_quota", { p_bucket, p_limit, p_seconds });
    const concurrent = await Promise.all(Array.from({ length: 8 }, () => take(key, 3, 10)));
    const delays = concurrent.map(ok);
    assert.equal(delays.filter((seconds) => seconds === 0).length, 3);
    assert.ok(delays.every((seconds) => seconds >= 0 && seconds <= 10));
    assert.equal(sql("select hits from benzart.rate_windows where bucket='" + old + "'"), "1", "les requêtes n’effacent pas les anciens compteurs");
    assert.equal(ok(await take(short, 1, 1)), 0);
    assert.equal(ok(await take(short, 1, 1)), 1);
    await sleep(1100);
    assert.equal(ok(await take(short, 1, 5)), 0);
    assert.ok((await worker.rpc("take_request_quota", { p_bucket: key, p_limit: 3, p_seconds: 10 })).error);
    assert.ok((await intake.rpc("prune_request_quotas")).error);
    assert.ok(ok(await worker.rpc("prune_request_quotas")) >= 1);
    assert.equal(sql("select count(*) from benzart.rate_windows where bucket='" + old + "'"), "0");
  } finally {
    sql("delete from benzart.rate_windows where bucket in ('" + key + "','" + old + "','" + short + "')");
  }
});

// Run only on the isolated local server, with its matching platform flag at startup.
test("Estimation partagée, adresse indisponible et délais de refus des photos", {
  skip: !["true", "netlify"].includes(process.env.BENZART_TEST_PROXY),
}, async () => {
  const addr = "192.0.2.75";
  const other = "192.0.2.76";
  const from = (ip) => ({ [process.env.BENZART_TEST_PROXY === "netlify" ? "x-nf-client-connection-ip" : "x-vercel-forwarded-for"]: ip });
  const keys = [];
  function setWindow(kind, address, hits, seconds) {
    const key = createHmac("sha256", process.env.SELECTION_SECRET).update(kind + ":" + address).digest("base64url");
    keys.push(key);
    sql("insert into benzart.rate_windows values ('" + key + "'," + hits + ",clock_timestamp()+make_interval(secs=>" + seconds + ")) on conflict(bucket) do update set hits=excluded.hits,until_at=excluded.until_at");
  }
  const model = ok(await service.from("models").select("id,config").eq("slug", "ronde-fumee").eq("status", "publie").single());
  const selection = { id: model.id, dims: model.config.reference, finish: model.config.finish, duo: false };
  const quote = (headers) => api("estimation", selection, undefined, headers);
  const valid = async (request) => {
    const response = await request;
    assert.equal(response.status, 200);
    return response.json();
  };
  const refuse = async (request, seconds) => {
    const response = await request;
    assert.equal(response.status, 429);
    const retry = Number(response.headers.get("Retry-After"));
    assert.ok(retry >= 1 && retry <= seconds, "Retry-After = " + retry);
    assert.match(response.headers.get("Cache-Control"), /no-store/);
    return retry;
  };
  const images = [];
  try {
    setWindow("estimation", addr, 119, 25);
    await valid(quote({ ...from(addr), cookie: "recette=client-un" }));
    const sameIp = await refuse(quote({ ...from(addr), cookie: "recette=client-deux" }), 25);
    await valid(quote(from(other)));

    setWindow("estimation", "unknown", 119, 25);
    await valid(quote({}));
    const noIp = await refuse(quote(from("indisponible")), 25);
    setWindow("estimation", addr, 120, 1);
    await sleep(1100);
    await valid(quote(from(addr)));

    const photo = readFileSync("supabase/demo/photos/ronde-fumee.webp");
    const metadata = { type: "image/webp", size: photo.byteLength };
    let cookie;
    for (let i = 0; i < 5; i++) {
      const response = await api("photo/reserver", metadata, undefined, { ...from(other), ...(cookie && { cookie }) });
      assert.equal(response.status, 200);
      cookie = response.headers.getSetCookie()[0].split(";")[0];
      const reserved = await response.json();
      images.push(reserved);
      const put = await fetch(reserved.url, { method: "PUT", headers: { "Content-Type": metadata.type }, body: photo });
      assert.ok(put.ok, "transfert signé");
    }
    const decoded = await Promise.all(images.map(({ ticket }) => api("photo/valider", { ticket }, undefined, { ...from(other), cookie })));
    const busy = decoded.filter((result) => result.status === 429);
    assert.ok(busy.length > 0 && decoded.some((result) => result.status === 200), "saturation locale des deux décodeurs");
    assert.ok(decoded.every((result) => result.status === 200 || result.status === 429));
    for (const response of busy) assert.equal(response.headers.get("Retry-After"), "2");
    setWindow("uploads", other, 18, 90);
    const photoQuota = await refuse(api("photo/reserver", metadata, undefined, from(other)), 90);
    assert.ok(photoQuota > 2);
    console.log(JSON.stringify({ shared_ip_s: sameIp, no_ip_s: noIp, photo_quota_s: photoQuota, photo_busy_s: 2, photo_busy_count: busy.length }));
  } finally {
    if (keys.length) sql("delete from benzart.rate_windows where bucket in (" + keys.map((key) => "'" + key + "'").join(",") + ")");
    if (images.length) {
      ok(await service.storage.from("temporaires").remove(images.map(({ id }) => id)));
      ok(await service.storage.from("inspirations").remove(images.map(({ id }) => id + ".webp")));
      ok(await service.from("inspiration_images").delete().in("id", images.map(({ id }) => id)));
    }
  }
});
