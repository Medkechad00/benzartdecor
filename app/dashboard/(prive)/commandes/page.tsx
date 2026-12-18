import { staff } from "@/lib/dashboard";
import { orderRows } from "@/lib/atelier-orders";
import { money, productionStates } from "@/lib/atelier-finance";
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}) {
  const {client}=await staff(), filters=await searchParams;
  const [data,people]=await Promise.all([orderRows(client,filters),client.rpc('atelier_staff')]);
  if(people.error)throw people.error;
  const pageUrl=(n:number)=>{const p=new URLSearchParams(Object.entries(filters).filter((e):e is [string,string]=>typeof e[1]==='string'));p.set('page',String(n));return '?'+p.toString();};
  return <><header className="deskHeading"><div><h1>Commandes</h1><p>Commandes créées après accord et acompte couvert.</p></div><a className="btn light" href="/dashboard/demandes/">Ouvrir les demandes</a></header>
    <form className="atelierToolbar"><label>Nom, téléphone ou référence<input name="q" type="search" defaultValue={filters.q}/></label><label>Production<select name="etat" defaultValue={filters.etat||''}><option value="">Tous les états</option>{Object.entries(productionStates).map(([s,label])=><option key={s} value={s}>{label}</option>)}</select></label><label>Responsable<select name="responsable" defaultValue={filters.responsable||''}><option value="">Tous</option>{people.data.map(s=><option key={s.user_id} value={s.user_id}>{s.display_name}</option>)}</select></label><button className="btn yellow">Filtrer</button></form>
    <div className="atelierGroup">{data.rows.length?<ul className="atelierDueList">{data.rows.map(o=><li key={o.id}><a href={'/dashboard/commandes/'+o.reference+'/'}><strong dir="auto">{o.contact} · {o.reference}</strong><span className="atelierHint">{o.inquiries.reference}</span><span>{productionStates[o.state as keyof typeof productionStates]} · V{o.quote_acceptances.quote_number}</span><span>Total {money(o.quote_acceptances.total_cents)} · solde {money(o.balance)}</span><span className="atelierHint">Livraison {o.delivery_on||'à préciser'} · échéance du solde {o.balance_due_on||'à préciser'}</span></a></li>)}</ul>:<p className="atelierEmpty">Aucune commande pour ces critères. L’accord seul ou un ancien statut d’acompte ne crée pas de commande.</p>}</div>
    <div className="deskActions">{data.page>1&&<a href={pageUrl(data.page-1)}>← Précédentes</a>}{data.more&&<a href={pageUrl(data.page+1)}>Commandes suivantes →</a>}</div>
  </>;
}
