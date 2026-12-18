import "server-only";
import type { staff } from "./dashboard";
import type { Database } from "./database.types";
import { quotePaperSchema, quoteAmounts } from "./quote";
import { businessDay } from "./business-day";
import { searchTerm } from "./dashboard";
import { phoneSchema } from "./domain";
type Client = Awaited<ReturnType<typeof staff>>["client"];
export type FollowUp = Database["public"]["Tables"]["follow_ups"]["Row"];
export type Dispatch = Database["public"]["Tables"]["quote_dispatches"]["Row"];
export async function atelierActivity(client: Client, id: string) {
  const [quotes, dispatches, followups, draft] = await Promise.all([
    client
      .from("inquiry_quote_versions")
      .select("*")
      .eq("inquiry_id", id)
      .order("number", { ascending: false }),
    client
      .from("quote_dispatches")
      .select("*")
      .eq("inquiry_id", id)
      .order("recorded_at", { ascending: false }),
    client.from("follow_ups").select("*").eq("inquiry_id", id).order("due_on"),
    client
      .from("inquiry_quote_drafts")
      .select("revision,finalized")
      .eq("inquiry_id", id)
      .maybeSingle(),
  ]);
  if (quotes.error || dispatches.error || followups.error || draft.error)
    throw quotes.error || dispatches.error || followups.error || draft.error;
  return {
    versions: quotes.data!.map((v) => {
      const paper = quotePaperSchema.safeParse(v.paper);
      const fallback = paper.success
        ? quoteAmounts(
            {
              detail: v.detail,
              schedule: v.schedule,
              tableCents: v.table_cents,
              deliveryCents: v.delivery_cents,
            },
            paper.data.depositBasisPoints,
            paper.data.depositTerms,
          )
        : { total: null, deposit: null, balance: null };
      return {
        number: v.number,
        finalized_at: v.finalized_at,
        total: v.total_cents ?? fallback.total,
        deposit: v.deposit_cents ?? fallback.deposit,
      };
    }),
    dispatches: dispatches.data!,
    followups: followups.data!,
    draft: draft.data,
    today: businessDay(),
  };
}
export type AtelierActivity = Awaited<ReturnType<typeof atelierActivity>>;
export async function dueFollowUps(
  client: Client,
  responsible?: string,
  q?: string,
) {
  let query = client
    .from("follow_ups")
    .select("*,inquiries!inner(reference,phone,note,project_details)")
    .eq("state", "a_faire")
    .lte("due_on", businessDay())
    .order("due_on")
    .order("id")
    .limit(51);
  if (responsible && /^[a-f0-9-]{36}$/i.test(responsible))
    query = query.eq("assigned_to", responsible);
  if (q?.trim()) {
    const safe = searchTerm(q),
      phone = phoneSchema.safeParse(q);
    if (phone.success) query = query.eq("inquiries.phone", phone.data);
    else if (safe)
      query = query.or(
        `reference.ilike.%${safe}%,phone.ilike.%${safe}%,note.ilike.%${safe}%,project_details->>display_name.ilike.%${safe}%,project_details->>project_label.ilike.%${safe}%`,
        { referencedTable: "inquiries" },
      );
    else query = query.eq("inquiries.reference", "");
  }
  const { data, error } = await query;
  if (error) throw error;
  return { rows: data.slice(0, 50), more: data.length > 50 };
}
