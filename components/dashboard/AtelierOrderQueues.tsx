import type { bureauOrders } from "@/lib/atelier-orders";
import { money } from "@/lib/atelier-finance";
export function AtelierOrderQueues({data}:{data:Awaited<ReturnType<typeof bureauOrders>>}) {
 return <>{(['deliveries','balances'] as const).map(kind=>{
 const result=data[kind];
 return <section className="atelierSection" key={kind} aria-label={kind==='deliveries'?'Livraisons proches':'Soldes à encaisser'}><h2>{kind==='deliveries'?'Livraisons · 7 prochains jours':'Soldes à encaisser'}</h2><div className="atelierGroup">
 {result.error?<p className="atelierEmpty" role="alert">Chargement impossible. <a href="">Réessayer</a></p>:result.data?.length?<ul className="atelierDueList">{result.data.slice(0,50).map(o=><li key={o.id}><a href={'/dashboard/commandes/'+o.reference+'/'}><strong>{o.reference} · {o.inquiry_reference}</strong><span>{kind==='deliveries'?o.delivery_on:money(o.balance_cents!)}</span>{kind==='balances'&&<span className="atelierHint">{!o.balance_due_on?'Échéance à préciser':o.balance_due_on<data.today?'En retard depuis le '+o.balance_due_on:o.balance_due_on===data.today?'À encaisser aujourd’hui':'Échéance le '+o.balance_due_on}</span>}</a></li>)}</ul>:<p className="atelierEmpty">{kind==='deliveries'?'Aucune livraison planifiée dans les sept prochains jours.':'Aucun solde à encaisser pour ces critères.'}</p>}</div>{result.data&&result.data.length>50&&<a href="/dashboard/commandes/">Voir toutes les commandes →</a>}</section>;
 })}</>;
}
