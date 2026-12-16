import "server-only";
import { internal, origin, live, review } from "./db";
const batchSize = 6;
const emailTimeoutMs = 8000;
const outboxOverdueMinutes = 10;
type Job = { id: string; reference: string; lease: string; attempt: number };
async function send(job: Job) {
  const text =
    "Nouvelle demande " +
    job.reference +
    "\n" +
    origin +
    "/dashboard/demandes/" +
    job.reference +
    "/";
  const to = process.env.ALERT_TO || (live ? "contact@benzartdecor.com" : "");
  if (!live && process.env.MAILPIT_URL) {
    const url = new URL(process.env.MAILPIT_URL);
    if (!["127.0.0.1", "localhost"].includes(url.hostname))
      throw Error("Local mailbox required");
    const r = await fetch(url.origin + "/api/v1/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        From: { Email: "atelier@example.test" },
        To: [{ Email: to }],
        Subject: "Benzart Decor · " + job.reference,
        Text: text,
      }),
      signal: AbortSignal.timeout(emailTimeoutMs),
    });
    if (!r.ok) throw Error("Mailpit");
    return "local-" + job.id;
  }
  if (review || !process.env.RESEND_API_KEY || !process.env.ALERT_FROM || !to)
    throw Error("Email config");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": "inquiry-" + job.id,
    },
    body: JSON.stringify({
      from: process.env.ALERT_FROM,
      to: [to],
      subject: "Benzart Decor · " + job.reference,
      text,
    }),
    signal: AbortSignal.timeout(emailTimeoutMs),
  });
  if (!r.ok) throw Error("Email provider");
  return (await r.json()).id;
}
// Envoie les alertes échues. Appelé juste après une demande et par le passage planifié.
export async function sendAlerts() {
  const client = internal("worker");
  const { data, error } = await client.rpc("claim_alerts", { p_batch: batchSize });
  if (error) throw error;
  let sent = 0,
    retry = 0;
  for (const job of data as Job[]) {
    let patch;
    try {
      const provider_id = await send(job);
      patch = { state: "envoyee", provider_id };
      sent++;
    } catch {
      patch = {
        state: "attente",
        next_attempt_at: new Date(
          Date.now() +
            Math.min(3600, 30 * 2 ** Math.min(job.attempt - 1, 7)) * 1000,
        ).toISOString(),
      };
      retry++;
    }
    const r = await client
      .from("notification_outbox")
      .update({ ...patch, lease_until: null, lease_token: null })
      .eq("id", job.id)
      .eq("lease_token", job.lease);
    if (r.error) throw r.error;
  }
  return { sent, retry };
}
export async function runMaintenance() {
  const client = internal("worker");
  const { sent, retry } = await sendAlerts();
  // Signed Storage upload authorizations can outlive the 15-minute attachment window.
  const stale = await client
    .from("inspiration_images")
    .select("id,private_path")
    .neq("state", "rattachee")
    .lt("expires_at", new Date(Date.now() - 2 * 3600000).toISOString())
    .limit(25);
  if (stale.error) throw stale.error;
  for (const im of stale.data) {
    for (const [bucket, path] of [
      ["temporaires", im.id],
      ["inspirations", im.private_path],
    ]) {
      const r = await client.storage.from(bucket).remove([path]);
      if (r.error) throw r.error;
    }
    const r = await client
      .from("inspiration_images")
      .delete()
      .eq("id", im.id)
      .is("inquiry_id", null);
    if (r.error) throw r.error;
  }
  if (process.env.PURGE_PROSPECTS === "true") {
    const due = await client.rpc("collect_prospect_purges");
    if (due.error) throw due.error;
    for (const path of due.data as string[]) {
      const d = await client.storage.from("inspirations").remove([path]);
      if (d.error) throw d.error;
      const ack = await client.rpc("ack_object_purge", { p_path: path });
      if (ack.error) throw ack.error;
    }
  }
  const orphaned = await client.rpc("old_temporary_paths");
  if (orphaned.error) throw orphaned.error;
  if (orphaned.data.length) {
    const d = await client.storage.from("temporaires").remove(orphaned.data);
    if (d.error) throw d.error;
  }
  const abandonedStories = await client.rpc("old_story_photos");
  if (abandonedStories.error) throw abandonedStories.error;
  if (abandonedStories.data.length) {
    const removed = await client.storage
      .from("temoignages")
      .remove(abandonedStories.data);
    if (removed.error) throw removed.error;
  }
  const oldest = await client
    .from("notification_outbox")
    .select("created_at")
    .neq("state", "envoyee")
    .order("created_at")
    .limit(1);
  if (oldest.error) throw oldest.error;
  const overdue =
    !!oldest.data[0] &&
    Date.parse(oldest.data[0].created_at) < Date.now() - outboxOverdueMinutes * 60000;
  if (overdue) console.warn("benzart_outbox_overdue", { thresholdMinutes: outboxOverdueMinutes });
  const pruned = await client.rpc("prune_request_quotas");
  if (pruned.error) throw pruned.error;
  return { sent, retry, expired: stale.data.length, overdue };
}
