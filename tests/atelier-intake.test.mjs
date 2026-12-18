import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomInt, randomUUID } from "node:crypto";
import { api, localContainer, loginAs, ok, service } from "./local.mjs";

test("The technical legacy receiver rejects public channels and its old implementation is private", () => {
  const sql = statement => execFileSync("docker", [
    "exec", localContainer, "psql", "-XAt", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-c", statement,
  ], { stdio: ["ignore", "pipe", "pipe"] });
  assert.throws(() => sql(`set role benzart_intake; select public.submit_inquiry('${randomUUID()}','unused','{"channel":"catalogue"}'::jsonb,null,null);`), /public_intake_closed/);
  assert.throws(() => sql(`set role benzart_intake; select public.submit_inquiry_legacy('${randomUUID()}','unused','{}'::jsonb,null,null);`), /permission denied/);
});

test("Concurrent distinct keys cannot silently create two projects for one new contact", async () => {
  const actor = await loginAs("mohamed");
  const phone = "+2126" + randomInt(10000000, 99999999);
  const details = { project_label: "Concurrence locale", brief: "Table de recette uniquement" };
  try {
    const responses = await Promise.all([1, 2].map(() => api("admin/dossier", { key: randomUUID(), phone, details }, actor.token)));
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
    assert.equal(ok(await service.from("contacts").select("id").eq("phone_e164", phone)).length, 1);
    assert.equal(ok(await service.from("inquiries").select("id").eq("phone", phone)).length, 1);
    const implicit = await actor.db.rpc("create_whatsapp_case", { p_key: randomUUID(), p_phone: phone, p_details: details, p_distinct: null });
    assert.match(implicit.error?.message || "", /distinct_project_required/);
    assert.equal(ok(await service.from("inquiries").select("id").eq("phone", phone)).length, 1);
  } finally {
    ok(await service.from("inquiries").delete().eq("phone", phone));
    ok(await service.from("contacts").delete().eq("phone_e164", phone));
  }
});
