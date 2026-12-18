import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { caseFinance } from "@/lib/atelier-orders";
import { money, productionStates } from "@/lib/atelier-finance";
import { FinanceHistory, OrderEditor, PaymentForm } from "@/components/dashboard/AtelierFinance";
export default async function Page({params,searchParams}:{params:Promise<{reference:string}>;searchParams:Promise<Record<string,string|undefined>>}) {
 const {client}=await staff(),{reference}=await params;
 const row=await client.from('orders').select('inquiry_id').eq('reference',reference).maybeSingle();if(row.error)throw row.error;if(!row.data)notFound();
 const [data,people]=await Promise.all([caseFinance(client,row.data.inquiry_id,(await searchParams).paiements),client.rpc('atelier_staff')]);if(people.error)throw people.error;
 const o=data.order!,a=data.acceptance!;
 const snapshot=a.project_snapshot as {reference:string;phone:string;details?:{display_name?:string;project_label?:string}}, frozen=a.frozen_quote as {agreed_config?:Record<string,unknown>;detail:string;schedule:string};
 const labels:Record<string,string>={model:'Modèle',dimensions:'Dimensions',finish:'Finition',base:'Piètement',country:'Pays',city:'Ville',agreedDetail:'Configuration convenue',agreedDelivery:'Livraison convenue'};
 return <><a className="deskBack" href="/dashboard/commandes/">← Commandes</a><header className="deskHeading"><div><h1>{o.reference}</h1><p>{productionStates[o.state as keyof typeof productionStates]} · {snapshot.details?.display_name||snapshot.phone}</p></div><a className="btn light" href={'/dashboard/demandes/'+snapshot.reference+'/'}>Ouvrir le dossier {snapshot.reference}</a></header>
 <div className="atelierCaseGrid"><div className="atelierCaseMain"><section className="atelierCard"><h2>Production et dates</h2><OrderEditor data={data} staff={people.data}/></section>
 <section className="atelierCard" aria-label="Paiements commande"><h2>Paiements</h2><dl className="atelierFacts"><div><dt>Total accepté V{a.quote_number}</dt><dd>{money(a.total_cents)}</dd></div><div><dt>Acompte convenu</dt><dd>{money(a.deposit_cents)}</dd></div><div><dt>Reçus confirmés</dt><dd>{money(data.paid)}</dd></div><div><dt>Solde restant</dt><dd data-balance>{money(data.balance!)}</dd></div><div><dt>Échéance</dt><dd>{o.balance_due_on||'À préciser'}</dd></div></dl><PaymentForm inquiry={o.inquiry_id} data={data}/><FinanceHistory data={data}/></section></div>
 <aside className="atelierCaseAside"><section className="atelierCard"><h2>Accord figé · V{a.quote_number}</h2><p>{a.accepted_on} · {a.actor_name}</p><p dir="auto">{snapshot.details?.project_label}</p><p dir="auto">{frozen.detail}</p><p dir="auto">{frozen.schedule}</p><dl className="atelierFacts">{Object.entries(frozen.agreed_config||{}).filter(([,v])=>typeof v==='string'&&v).map(([k,v])=><div key={k}><dt>{labels[k]||k}</dt><dd dir="auto">{String(v)}</dd></div>)}</dl><a href={'/dashboard/demandes/'+snapshot.reference+'/devis/?version='+a.quote_number}>Ouvrir le PDF accepté V{a.quote_number}</a><p className="atelierHint">Le total et la configuration acceptés restent indépendants des révisions suivantes.</p></section></aside></div></>;
}
