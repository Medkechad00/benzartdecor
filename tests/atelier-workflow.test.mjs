import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { api, client, service, loginAs, ok } from "./local.mjs";
import fs from "node:fs";
import ts from "typescript";
const module = { exports: {} };
new Function(
  "exports",
  ts.transpileModule(fs.readFileSync("lib/business-day.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
)(module.exports);
const { businessDay } = module.exports;
test("Business day uses Casablanca at midnight, including the Ramadan UTC offset", () => {
  assert.equal(businessDay(new Date("2026-01-18T23:30:00Z")), "2026-01-19");
  assert.equal(businessDay(new Date("2026-12-18T23:30:00Z")), "2026-12-18");
  assert.equal(businessDay(new Date("2026-03-01T23:30:00Z")), "2026-03-01");
});
test("Immutable quote terms, explicit version sends, follow-up concurrency, permissions and historical compatibility", async () => {
  const actor = await loginAs("mohamed"),
    second = await loginAs("mehdi"),
    ordinary = await loginAs("visiteur"),
    aal1 = await loginAs("mehdi", { totp: false });
  const details = {
    project_label: "Samira — tests SQL",
    brief: "Fixture locale",
    dimensions: "220 × 95 × 75 cm",
    finish: "Résine transparente",
    country: "Maroc",
    city: "Rabat",
    internal_notes: "NEVER IN PDF",
  };
  const creation = await api(
    "admin/dossier",
    {
      key: randomUUID(),
      phone: "+212600000097",
      details,
      distinctProject: true,
    },
    actor.token,
  );
  assert.equal(creation.status, 200);
  const { reference } = await creation.json();
  const q = ok(
    await service
      .from("inquiries")
      .select("*")
      .eq("reference", reference)
      .single(),
  );
  const paper = {
    lang: "fr",
    reference,
    model: "Samira",
    recordedEstimate: null,
    estimateLabel: "Estimation",
    seller: "Recette",
    address: "Local",
    email: "fixture@example.test",
    demo: true,
    labels: Array(12).fill("Recette"),
    depositBasisPoints: 3000,
    frozenAmounts: { total: 1, deposit: 1, balance: 0 },
  };
  const args = {
    p_inquiry: q.id,
    p_expected: 0,
    p_detail: "220 × 95 × 75 cm",
    p_schedule: "Rabat, 5 semaines",
    p_table: 1700000,
    p_delivery: 100000,
    p_paper: paper,
    p_deposit: { mode: "percent", basisPoints: 3000 },
  };
  try {
    assert.equal(
      (
        await api(
          "admin/statut",
          { id: q.id, version: q.version, status: "devis" },
          actor.token,
        )
      ).status,
      400,
    );
    for (const db of [client(), ordinary.db, aal1.db]) {
      assert.ok((await db.rpc("save_atelier_quote", args)).error);
      for (const table of ["quote_dispatches", "follow_ups"])
        assert.deepEqual((await db.from(table).select("*")).data || [], []);
      assert.ok(
        (
          await db.rpc("record_quote_sent", {
            p_key: randomUUID(),
            p_inquiry: q.id,
            p_number: 1,
            p_sent_on: businessDay(),
          })
        ).error,
      );
      assert.ok(
        (
          await db.rpc("plan_follow_up", {
            p_key: randomUUID(),
            p_inquiry: q.id,
            p_due_on: businessDay(),
            p_assigned: actor.id,
            p_note: "",
          })
        ).error,
      );
    }
    assert.ok(
      (
        await actor.db.rpc("save_atelier_quote", {
          ...args,
          p_deposit: { mode: "fixed", amountCents: 1800001 },
        })
      ).error,
    );
    assert.ok(
      (
        await actor.db.rpc("save_atelier_quote", {
          ...args,
          p_deposit: { mode: "percent", basisPoints: -1 },
        })
      ).error,
    );
    assert.ok(
      (
        await actor.db.rpc("save_inquiry_quote", {
          ...args,
          p_deposit: undefined,
        })
      ).error,
    );
    ok(await actor.db.rpc("save_atelier_quote", args));
    const v1 = ok(
      await service
        .from("inquiry_quote_versions")
        .select("*")
        .eq("inquiry_id", q.id)
        .eq("number", 1)
        .single(),
    );
    assert.equal(v1.total_cents, 1800000);
    assert.equal(v1.deposit_cents, 540000);
    assert.equal(v1.balance_cents, 1260000);
    assert.deepEqual(v1.paper.frozenAmounts, {
      total: 1800000,
      deposit: 540000,
      balance: 1260000,
    });
    assert.equal(v1.agreed_config.dimensions, details.dimensions);
    assert.ok(!JSON.stringify(v1.paper).includes(details.internal_notes));
    assert.equal(
      ok(
        await service
          .from("quote_dispatches")
          .select("id")
          .eq("inquiry_id", q.id),
      ).length,
      0,
    );
    const key = randomUUID(),
      send = { key, inquiry: q.id, version: 1, sentOn: businessDay() };
    assert.deepEqual(
      (
        await Promise.all([
          api("admin/atelier/envoi", send, actor.token),
          api("admin/atelier/envoi", send, actor.token),
        ])
      ).map((r) => r.status),
      [200, 200],
    );
    assert.equal(
      (await api("admin/atelier/envoi", { ...send, version: 2 }, actor.token))
        .status,
      409,
    );
    assert.equal(
      (
        await api(
          "admin/atelier/envoi",
          { ...send, key: randomUUID(), version: 99 },
          actor.token,
        )
      ).status,
      400,
    );
    ok(
      await service
        .from("inquiries")
        .update({
          project_details: { ...details, dimensions: "Changed after V1" },
        })
        .eq("id", q.id),
    );
    ok(
      await second.db.rpc("save_atelier_quote", {
        ...args,
        p_expected: 1,
        p_deposit: { mode: "fixed", amountCents: 540000 },
      }),
    );
    const versions = ok(
      await service
        .from("inquiry_quote_versions")
        .select("*")
        .eq("inquiry_id", q.id)
        .order("number"),
    );
    assert.deepEqual(versions[0], v1);
    assert.equal(versions[1].deposit_cents, v1.deposit_cents);
    assert.equal(
      ok(
        await service
          .from("quote_dispatches")
          .select("*")
          .eq("inquiry_id", q.id),
      ).length,
      1,
    );
    const taskId = randomUUID(),
      plan = {
        key: taskId,
        inquiry: q.id,
        dueOn: businessDay(),
        assignedTo: actor.id,
        note: "Recette",
      };
    assert.deepEqual(
      (
        await Promise.all([
          api("admin/atelier/relance", plan, actor.token),
          api("admin/atelier/relance", plan, actor.token),
        ])
      ).map((r) => r.status),
      [200, 200],
    );
    assert.equal(
      (
        await api(
          "admin/atelier/relance",
          { ...plan, note: "Changed" },
          actor.token,
        )
      ).status,
      409,
    );
    assert.deepEqual(
      (
        await Promise.all([
          actor.db.rpc("complete_follow_up", { p_id: taskId, p_expected: 1 }),
          second.db.rpc("complete_follow_up", { p_id: taskId, p_expected: 1 }),
        ])
      ).map((r) => r.error),
      [null, null],
    );
    const completed = ok(
      await service.from("follow_ups").select("*").eq("id", taskId).single(),
    );
    assert.equal(completed.revision, 2);
    assert.equal(completed.state, "faite");
    assert.ok(completed.completed_by);
    assert.ok(completed.completed_at);
    assert.ok(
      (
        await actor.db.from("quote_dispatches").insert({
          id: randomUUID(),
          inquiry_id: q.id,
          quote_number: 1,
          sent_on: businessDay(),
          created_by: actor.id,
          created_by_name: "forged",
        })
      ).error,
    );
    assert.ok(
      (
        await actor.db
          .from("inquiry_quote_versions")
          .update({ deposit_cents: 1 })
          .eq("inquiry_id", q.id)
      ).error,
    );
    ok(
      await service
        .from("admin_members")
        .update({ active: false })
        .eq("user_id", second.id),
    );
    try {
      assert.ok(
        (await second.db.rpc("save_atelier_quote", { ...args, p_expected: 2 }))
          .error,
      );
      assert.ok(
        (
          await second.db.rpc("complete_follow_up", {
            p_id: taskId,
            p_expected: 2,
          })
        ).error,
      );
      assert.ok(
        (
          await second.db.rpc("record_quote_sent", {
            p_key: randomUUID(),
            p_inquiry: q.id,
            p_number: 1,
            p_sent_on: businessDay(),
          })
        ).error,
      );
      assert.deepEqual(ok(await second.db.from("follow_ups").select("*")), []);
    } finally {
      ok(
        await service
          .from("admin_members")
          .update({ active: true })
          .eq("user_id", second.id),
      );
    }
    const after = ok(
      await service
        .from("inquiries")
        .select("status,deposit_received_at")
        .eq("id", q.id)
        .single(),
    );
    assert.equal(after.status, "devis");
    assert.equal(after.deposit_received_at, null);
  } finally {
    ok(await service.from("inquiries").delete().eq("id", q.id));
  }
});
