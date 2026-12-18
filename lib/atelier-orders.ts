import "server-only";
import type { staff } from "./dashboard";
import { searchTerm } from "./dashboard";
import { businessDay } from "./business-day";
import { phoneSchema } from "./domain";
type Client = Awaited<ReturnType<typeof staff>>["client"];
export async function caseFinance(client: Client, inquiry: string, paymentPage?: string) {
  const page=/^\d{1,5}$/.test(paymentPage||'')?Math.max(1,Number(paymentPage)):1;
  const [acceptance, order, events] = await Promise.all([
    client.from("quote_acceptances").select("*").eq("inquiry_id", inquiry).maybeSingle(),
    client.from("orders").select("*").eq("inquiry_id", inquiry).maybeSingle(),
    client.from("atelier_events").select("*").eq("inquiry_id", inquiry).order("occurred_at"),
  ]);
  if (acceptance.error || order.error || events.error) throw acceptance.error || order.error || events.error;
  const [receipts,totals] = acceptance.data ? await Promise.all([
    client.from("payments").select("*",{count:'exact'}).eq("acceptance_id", acceptance.data.id).order("received_on",{ascending:false}).order("created_at",{ascending:false}).order('id').range((page-1)*50,page*50-1),
    client.from('atelier_acceptance_balances').select('paid_cents,balance_cents').eq('id',acceptance.data.id).single(),
  ]) : [{data:[],error:null,count:0},{data:null,error:null}];
  if (receipts.error || totals.error) throw receipts.error || totals.error;
  const paid = totals.data?.paid_cents ?? 0;
  return { acceptance: acceptance.data, order: order.data, receipts: receipts.data!, events: events.data!, paid, balance: totals.data?.balance_cents ?? null, receiptPage:page, receiptCount:receipts.count??0, today: businessDay() };
}
export type CaseFinance = Awaited<ReturnType<typeof caseFinance>>;
export async function bureauOrders(client: Client, filters: Record<string,string|undefined>) {
  const today=businessDay(), end=new Date(today+'T12:00:00Z');end.setUTCDate(end.getUTCDate()+7);
  const last=businessDay(end);
  const query=()=>{
    let q=client.from('atelier_order_balances').select('*');
    if(filters.responsable&&/^[a-f0-9-]{36}$/i.test(filters.responsable))q=q.eq('assigned_to',filters.responsable);
    const safe=searchTerm(filters.q||''), phone=phoneSchema.safeParse(filters.q||'');
    if(phone.success)q=q.eq('phone',phone.data);
    else if(safe)q=q.or(`reference.ilike.%${safe}%,inquiry_reference.ilike.%${safe}%,phone.ilike.%${safe}%,project_details->>display_name.ilike.%${safe}%,project_details->>project_label.ilike.%${safe}%`);
    return q;
  };
  const [deliveries,balances]=await Promise.all([
    query().neq('state','livree').gte('delivery_on',today).lte('delivery_on',last).order('delivery_on').limit(51),
    query().gt('balance_cents',0).order('balance_due_on',{nullsFirst:false}).order('created_at').limit(51),
  ]);
  return {deliveries,balances,today};
}
export async function orderRows(client: Client, filters: Record<string, string | undefined> = {}) {
  let query = client.from("atelier_order_balances").select("*").order("created_at", { ascending: false }).order("id");
  if (filters.responsable && /^[a-f0-9-]{36}$/i.test(filters.responsable)) query = query.eq("assigned_to", filters.responsable);
  if (filters.etat && ["a_lancer", "en_fabrication", "prete", "livraison_planifiee", "livree"].includes(filters.etat)) query = query.eq("state", filters.etat);
  const safe = searchTerm(filters.q || ""), phone=phoneSchema.safeParse(filters.q||'');
  if(phone.success)query=query.eq('phone',phone.data);
  else if(safe)query=query.or(`reference.ilike.%${safe}%,inquiry_reference.ilike.%${safe}%,phone.ilike.%${safe}%,project_details->>display_name.ilike.%${safe}%,project_details->>project_label.ilike.%${safe}%`);
  const page = /^\d{1,5}$/.test(filters.page || "") ? Math.max(0, Number(filters.page) - 1) : 0;
  const result = await query.range(page * 50, page * 50 + 50);
  if (result.error) throw result.error;
  return { rows: result.data.slice(0,50).map(r=>({contact:r.project_details&&typeof r.project_details==='object'&&!Array.isArray(r.project_details)&&typeof r.project_details.display_name==='string'&&r.project_details.display_name?r.project_details.display_name:r.phone||r.inquiry_reference!,id:r.id!,reference:r.reference!,state:r.state!,delivery_on:r.delivery_on,balance_due_on:r.balance_due_on,balance:r.balance_cents!,inquiries:{reference:r.inquiry_reference!},quote_acceptances:{total_cents:r.total_cents!,quote_number:r.quote_number!}})), more: result.data.length > 50, page: page + 1 };
}
