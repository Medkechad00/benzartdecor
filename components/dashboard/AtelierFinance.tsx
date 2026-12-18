"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { post, ApiError } from "@/lib/web";
import { money, productionStates } from "@/lib/atelier-finance";
import type { CaseFinance } from "@/lib/atelier-orders";
import type { AtelierActivity } from "@/lib/atelier-workflow";
import type { ReactNode } from "react";

export function MutationForm({ action, payload, children, label, onSuccess }: {
  action: string; payload: (fields: FormData) => object; children: ReactNode; label: string; onSuccess?: (result: Record<string, unknown>) => void;
}) {
  const router = useRouter(), key = useRef(""), lock = useRef(false);
  const [ready, setReady] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState(false), [conflict, setConflict] = useState(false), [sessionError,setSessionError]=useState(false);
  useEffect(() => setReady(true), []);
  return <form className="formstack" onChange={() => { key.current = ""; setDone(false); }} onSubmit={async e => {
    e.preventDefault(); if (lock.current) return;
    lock.current = true; setBusy(true); setError(""); setConflict(false); key.current ||= crypto.randomUUID();
    try {
      const r = await post<{result: Record<string, unknown>}>(action, { key: key.current, ...payload(new FormData(e.currentTarget)) });
      setDone(true); key.current = ""; router.refresh(); onSuccess?.(r.result);
    } catch (err) { setError((err as Error).message); setSessionError(err instanceof ApiError && [401,403].includes(err.status)); setConflict(err instanceof ApiError && err.status === 409); }
    finally { lock.current = false; setBusy(false); }
  }}>
    <fieldset className="formstack" disabled={!ready || busy || done}>{children}<button className="btn yellow">{busy ? "Enregistrement…" : label}</button></fieldset>
    {error && <p role="alert">{error} {sessionError && <a href="/dashboard/connexion/">Se reconnecter</a>} {conflict && <button type="button" className="btn light" onClick={() => router.refresh()}>Recharger les données</button>}</p>}
    {done && <p role="status">Enregistré.</p>}
  </form>;
}
const receipt = (f: FormData) => ({ amount: String(f.get("amount")), receivedOn: String(f.get("receivedOn")), method: String(f.get("method")), reference: String(f.get("reference") || "") });
function ReceiptFields({ today }: { today: string }) {
  return <div className="atelierFields">
    <label>Montant reçu (MAD)<input name="amount" inputMode="decimal" required pattern="[0-9]+([.,][0-9]{1,2})?" /></label>
    <label>Reçu le<input type="date" name="receivedOn" required max={today} defaultValue={today} /></label>
    <label>Moyen de paiement<select name="method"><option value="virement">Virement</option><option value="especes">Espèces</option><option value="autre">Autre</option></select></label>
    <label>Référence du paiement (facultative)<input name="reference" maxLength={120} /></label>
  </div>;
}
export function FinanceHistory({ data }: { data: CaseFinance }) {
  return <>
    <h3 id="paiements">Reçus confirmés · {data.receiptCount}</h3>
    {data.receipts.length ? <ul className="atelierLedger">{data.receipts.map(p => <li key={p.id} data-payment={p.id}><strong>{money(p.amount_cents)}</strong> · {p.received_on} · {{virement:"Virement",especes:"Espèces",autre:"Autre"}[p.method] || p.method}<br/><span className="atelierHint">{p.reference || "Sans référence"} · {p.actor_name} · saisi le {new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Casablanca',dateStyle:'short',timeStyle:'short'}).format(new Date(p.created_at))}</span></li>)}</ul> : <p>Aucun versement confirmé.</p>}
    <div className="deskActions">{data.receiptPage>1&&<a href={'?paiements='+(data.receiptPage-1)+'#paiements'}>Reçus plus récents</a>}{data.receiptPage*50<data.receiptCount&&<a href={'?paiements='+(data.receiptPage+1)+'#paiements'}>Reçus précédents</a>}</div>
    <details className="atelierDisclosure"><summary>Historique atelier</summary>{data.events.length ? data.events.map(e => <p key={e.id}><time>{new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Casablanca',dateStyle:'short',timeStyle:'short'}).format(new Date(e.occurred_at))}</time> · {({case_updated:'Projet modifié',quote_accepted:'Accord consigné',payment_recorded:'Paiement enregistré',deposit_confirmed:'Acompte confirmé / commande créée',order_updated:'Production / dates modifiées'} as Record<string,string>)[e.kind] || e.kind} · {e.actor_name}{e.kind==='order_updated' && e.details && typeof e.details==='object' && !Array.isArray(e.details) && <span> · {productionStates[String(e.details.from) as keyof typeof productionStates]} → {productionStates[String(e.details.to) as keyof typeof productionStates]}</span>}</p>) : <p>Aucun événement atelier.</p>}</details>
  </>;
}
export function PaymentForm({ inquiry, data }: { inquiry: string; data: CaseFinance }) {
  if (!data.acceptance || data.balance === 0) return null;
  return <details className="atelierDisclosure"><summary>Enregistrer un paiement{data.order ? "" : " partiel"}</summary>
    <p className="atelierHint">Versement confirmé uniquement. Cette action ne lance pas la production.</p>
    <MutationForm key={data.paid} action="admin/atelier/paiement" payload={f => ({ inquiry, receipt: receipt(f) })} label="Enregistrer le paiement"><ReceiptFields today={data.today}/></MutationForm>
  </details>;
}
export function AtelierFinance({ inquiry, revision, status, data, versions }: { inquiry: string; revision: number; status: string; data: CaseFinance; versions: AtelierActivity["versions"] }) {
  const [withReceipt, setWithReceipt] = useState(true);
  const a = data.acceptance;
  return <section className="atelierSection" aria-label="Accord et paiements"><h2>Accord et paiements</h2><div className="atelierCard">
    {status==='acompte' && !data.order && <p role="note"><strong>Acompte historique — à rapprocher.</strong> Le statut ancien ne prouve ni accord ni réception d’argent.</p>}
    {!a ? <>
      <p>Aucune acceptation consignée.</p>
      {versions.length && status!=='sans_suite' ? <details className="atelierDisclosure"><summary>Consigner l’accord client</summary>
        <MutationForm action="admin/atelier/acceptation" payload={f => ({ inquiry, expected: revision, version: Number(f.get('version')), acceptedOn: String(f.get('acceptedOn')), confirmed: f.get('confirmed')==='on' })} label="Enregistrer l’acceptation">
          <label>Version acceptée<select name="version" required defaultValue=""><option value="" disabled>Choisir la version convenue</option>{versions.map(v=><option key={v.number} value={v.number}>V{v.number} · {v.total===null?'Montant historique':money(v.total)} · acompte {v.deposit===null?'à vérifier':money(v.deposit)}</option>)}</select></label>
          <label>Accord reçu le<input name="acceptedOn" type="date" required max={data.today} defaultValue={data.today}/></label>
          <label className="atelierCheck"><input type="checkbox" name="confirmed" required/>Le client a explicitement accepté cette version. Je consigne cet accord.</label>
        </MutationForm></details> : <p className="atelierHint">Finalisez un devis pour consigner un accord.</p>}
    </> : <>
      <p><strong>V{a.quote_number} acceptée le {a.accepted_on}</strong> · {a.actor_name}</p>
      <dl className="atelierFacts"><div><dt>Total accepté figé</dt><dd>{money(a.total_cents)}</dd></div><div><dt>Acompte convenu</dt><dd>{money(a.deposit_cents)}</dd></div><div><dt>Reçus confirmés</dt><dd>{money(data.paid)}</dd></div><div><dt>Solde restant</dt><dd data-balance>{money(data.balance!)}</dd></div></dl>
      <p className="atelierHint">Les révisions de devis et du projet ne modifient pas cet accord.</p>
      {data.order ? <a className="btn yellow" href={'/dashboard/commandes/'+data.order.reference+'/'}>Ouvrir la commande {data.order.reference}</a> : <>
        <p>{data.paid<a.deposit_cents ? 'Acompte non couvert : aucune commande, aucune fabrication lancée.' : 'Acompte couvert : confirmez explicitement pour créer la commande.'}</p>
        <details className="atelierDisclosure"><summary>Confirmer l’acompte et créer la commande</summary>
          <label className="atelierCheck"><input type="checkbox" checked={withReceipt} onChange={e=>setWithReceipt(e.target.checked)}/>Enregistrer un reçu avec cette confirmation</label>
          <MutationForm action="admin/atelier/acompte" payload={f=>({inquiry,expected:revision,receipt:withReceipt?receipt(f):null})} label="Confirmer l’acompte reçu">
            {withReceipt && <ReceiptFields today={data.today}/>}
            <p className="atelierHint">Acompte requis {money(a.deposit_cents)}. Les versements déjà enregistrés sont pris en compte. La commande naît seulement si l’acompte est couvert.</p>
          </MutationForm>
        </details>
      </>}
      <PaymentForm inquiry={inquiry} data={data}/>
    </>}
    <FinanceHistory data={data}/>
  </div></section>;
}
export function OrderEditor({ data, staff }: { data: CaseFinance; staff: {user_id:string;display_name:string}[] }) {
  const o=data.order!;
  const states=Object.keys(productionStates) as (keyof typeof productionStates)[], index=states.indexOf(o.state as keyof typeof productionStates);
  return <MutationForm key={o.revision} action="admin/atelier/commande" payload={f=>({order:o.id,expected:o.revision,state:String(f.get('state')),assigned:String(f.get('assigned'))||null,dates:Object.fromEntries(['productionDueOn','deliveryOn','deliveredOn','balanceDueOn'].map(k=>[k,String(f.get(k)||'')]))})} label="Enregistrer le suivi de commande">
    <label>État de production<select name="state" defaultValue={o.state}>{states.filter((_,i)=>i===index||i===index+1).map(s=><option key={s} value={s}>{productionStates[s]}</option>)}</select></label>
    <label>Responsable commande<select name="assigned" defaultValue={o.assigned_to||''}><option value="">Non affectée</option>{o.assigned_to&&!staff.some(s=>s.user_id===o.assigned_to)&&<option value={o.assigned_to}>Membre inactif — réaffecter</option>}{staff.map(s=><option key={s.user_id} value={s.user_id}>{s.display_name}</option>)}</select></label>
    <div className="atelierFields"><label>Cible fabrication<input type="date" name="productionDueOn" defaultValue={o.production_due_on||''}/></label><label>Livraison planifiée le<input type="date" name="deliveryOn" defaultValue={o.delivery_on||''}/></label><label>Livraison effectuée le<input type="date" name="deliveredOn" max={data.today} defaultValue={o.delivered_on||''}/></label><label>Échéance du solde<input type="date" name="balanceDueOn" defaultValue={o.balance_due_on||''}/></label></div>
    <p className="atelierHint">Planifier exige une date. Livrée exige la date effective. La livraison ne règle aucun solde. Une échéance vide reste à préciser.</p>
  </MutationForm>;
}
