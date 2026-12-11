import "server-only";
import { internal, origin, live, review } from "./db";
const batchSize = 6;
const emailTimeoutMs = 8000;
const outboxOverdueMinutes = 10;
type Job = { id: string; reference: string; lease: string; attempt: number };
function alertTransport() {
  const { ALERT_TO: to, ALERT_FROM: from, MAILPIT_URL: mailpit, RESEND_API_KEY: apiKey } = process.env;
  if (!to) return null;
  if (!live && mailpit) {
    const url = new URL(mailpit);
    if (!["127.0.0.1", "localhost"].includes(url.hostname))
      throw Error("Local mailbox required");
    return { type: "mailpit" as const, origin: url.origin, to };
  }
  if (review || !apiKey || !from) return null;
  return { type: "resend" as const, to, from, apiKey };
}
type Transport = NonNullable<ReturnType<typeof alertTransport>>;

async function send(job: Job, transport: Transport) {
  const link = new URL(`/dashboard/demandes/${encodeURIComponent(job.reference)}/`, origin).href;
  const text = job.reference + "\n" + link;
  const idempotencyKey = "inquiry-" + job.id;
  if (transport.type === "mailpit") {
    const messageId = idempotencyKey + "@example.test";
    const providerId = "local-" + job.id;
    const signal = AbortSignal.timeout(emailTimeoutMs);
    if (job.attempt > 1) {
      // Mailpit can accept a timed-out request when it resumes. Check its mailbox before retrying.
      const search = new URL("/api/v1/search", transport.origin);
      search.searchParams.set("query", "message-id:" + messageId);
      const found = await fetch(search, { signal });
      if (!found.ok) throw Error("Mailpit search");
      const { messages }: { messages: { MessageID: string }[] | null } = await found.json();
      if (messages?.some((message) => message.MessageID === messageId)) return providerId;
    }
    const r = await fetch(transport.origin + "/api/v1/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        From: { Email: "atelier@example.test" },
        To: [{ Email: transport.to }],
        Subject: job.reference,
        Text: text,
        Headers: { "Message-ID": "<" + messageId + ">" },
      }),
      signal,
    });
    if (!r.ok) throw Error("Mailpit");
    return providerId;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + transport.apiKey,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      from: transport.from,
      to: [transport.to],
      subject: job.reference,
      text,
    }),
    signal: AbortSignal.timeout(emailTimeoutMs),
  });
  if (!r.ok) throw Error("Email provider");
  const { id } = await r.json();
  if (typeof id !== "string" || !id) throw Error("Email provider response");
  return id;
}
export async function previewProspectPurge() {
  const { data, error } = await internal("worker").rpc("preview_prospect_purges");
  if (error) throw error;
  return data;
}

export async function runMaintenance(maxAlerts = batchSize) {
  const client = internal("worker");
  let sent = 0,
    retry = 0;
  const transport = alertTransport();
  if (transport) {
    const { data, error } = await client.rpc("claim_alerts", { p_batch: maxAlerts });
    if (error) throw error;
    for (const job of data) {
      let patch;
      try {
        const provider_id = await send(job, transport);
        patch = { state: "envoyee", provider_id };
      } catch {
        patch = {
          state: "attente",
          next_attempt_at: new Date(
            Date.now() + Math.min(3600, 30 * 2 ** Math.min(job.attempt - 1, 7)) * 1000,
          ).toISOString(),
        };
      }
      const r = await client
        .from("notification_outbox")
        .update({ ...patch, lease_until: null, lease_token: null })
        .eq("id", job.id)
        .eq("lease_token", job.lease)
        .select("id")
        .single();
      if (r.error) throw r.error;
      if (patch.state === "envoyee") sent++;
      else retry++;
    }
  }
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
  return { sent, retry, alertsEnabled: !!transport, expired: stale.data.length, overdue };
}
