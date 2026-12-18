import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { client, localContainer } from "./local.mjs";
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
});
test("La purge distingue un prospect échu, un échange récent et une commande avec acompte", () => {
  const sql = `
 begin;
 do $$ declare old_id uuid; fresh_id uuid; order_id uuid; photo text:=gen_random_uuid()::text||'.webp';
 begin
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,last_contact_at) values('whatsapp','+12025550161','{}','inconnue','/',now()-interval '91 days') returning id into old_id;
 insert into public.inspiration_images(owner_hash,private_path,state,inquiry_id) values('synthetique',photo,'rattachee',old_id);
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,last_contact_at) values('whatsapp','+12025550161','{}','inconnue','/',now()-interval '1 day') returning id into fresh_id;
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,last_contact_at,status,deposit_received_at) values('whatsapp','+12025550161','{}','inconnue','/',now()-interval '95 days','acompte',now()-interval '91 days') returning id into order_id;
 perform public.collect_prospect_purges();
 if exists(select from public.inquiries where id=old_id) or not exists(select from benzart.object_purges where path=photo) then raise exception 'prospect non purgé';end if;
 if (select count(*) from public.inquiries where id in (fresh_id,order_id))<>2 then raise exception 'conservation incorrecte';end if;
 end $$;
 rollback;
 `;
  execFileSync(
    "docker",
    [
      "exec",
      "-i",
      localContainer,
      "psql",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
    ],
    { input: sql, stdio: ["pipe", "pipe", "pipe"] },
  );
});
test('La purge conserve un devis archivé et l’historique de relance après 90 jours',()=>{
 const sql=`begin;
 do $$ declare quote_id uuid; follow_id uuid; member_id uuid;
 begin
 select user_id into strict member_id from public.admin_members order by user_id limit 1;
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,last_contact_at) values('catalogue','+12025550162','{}','direct','/',now()-interval '100 days') returning id into quote_id;
 insert into public.inquiry_quote_versions(inquiry_id,number,detail,schedule,table_cents,delivery_cents,paper) values(quote_id,1,'Archive fictive','Local',1700000,100000,'{}');
 insert into public.inquiries(channel,phone,snapshot,source,landing_path,last_contact_at) values('inspiration','+12025550163','{}','instagram','/',now()-interval '100 days') returning id into follow_id;
 insert into public.follow_ups(id,inquiry_id,due_on,assigned_to,assigned_name,created_by) values(gen_random_uuid(),follow_id,current_date,member_id,'Recette',member_id);
 perform public.collect_prospect_purges();
 if (select count(*) from public.inquiries where id in(quote_id,follow_id))<>2 then raise exception 'archive ou historique de relance supprimé';end if;
 end $$;rollback;`;
 execFileSync('docker',['exec','-i',localContainer,'psql','-X','-U','postgres','-v','ON_ERROR_STOP=1'],{input:sql,stdio:['pipe','pipe','pipe']});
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
