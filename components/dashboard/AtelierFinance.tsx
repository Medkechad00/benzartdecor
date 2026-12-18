import { money, productionStates } from "@/lib/atelier-finance";
import { dayText, stampText } from "@/lib/desk-format";
import type { CaseFinance } from "@/lib/atelier-orders";
import type { AtelierActivity } from "@/lib/atelier-workflow";
import { AcceptanceForm, DepositForm, PaymentForm } from "./AtelierForms";
import { StatusTag } from "./Workshop";

const methods: Record<string, string> = { virement: "Virement", especes: "Espèces", autre: "Autre" };
const eventNames: Record<string, string> = {
  case_updated: "Projet modifié", quote_accepted: "Accord consigné", payment_recorded: "Paiement enregistré",
  deposit_confirmed: "Acompte confirmé, commande créée", order_updated: "Production ou dates modifiées",
};
const stateName = (value: unknown) => productionStates[String(value) as keyof typeof productionStates];

export function Meter({ data }: { data: CaseFinance }) {
  const total = data.acceptance!.total_cents, ratio = total ? Math.min(100, data.paid / total * 100) : 0;
  return <div className="deskMeter" aria-hidden="true"><span style={{ width: ratio.toFixed(1) + "%" }} /></div>;
}

export function ReceiptList({ data }: { data: CaseFinance }) {
  const older = data.receiptPage * 50 < data.receiptCount;
  return <section aria-labelledby="paiements">
    <h3 id="paiements">Reçus confirmés · {data.receiptCount}</h3>
    {data.receipts.length ? <ul className="atelierLedger">{data.receipts.map((p) => <li key={p.id} data-payment={p.id}>
      <span>{dayText(p.received_on)} · {methods[p.method] || p.method}</span><span className="deskAmount">{money(p.amount_cents)}</span>
      <span className="atelierHint"><bdi>{p.reference || "Sans référence"}</bdi> · saisi par <bdi>{p.actor_name}</bdi> le {stampText(p.created_at)}</span>
    </li>)}</ul> : <p className="deskMuted">Aucun versement confirmé.</p>}
    {(data.receiptPage > 1 || older) && <nav className="deskActions" aria-label="Pages de reçus">
      {data.receiptPage > 1 && <a className="textlink" href={"?paiements=" + (data.receiptPage - 1) + "#paiements"}>Reçus plus récents</a>}
      {older && <a className="textlink" href={"?paiements=" + (data.receiptPage + 1) + "#paiements"}>Reçus précédents</a>}
    </nav>}
  </section>;
}

export function EventList({ data }: { data: CaseFinance }) {
  if (!data.events.length) return <p className="deskMuted">Aucun événement atelier.</p>;
  return <ol className="deskTimeline">{data.events.map((e) => {
    const details = e.details && typeof e.details === "object" && !Array.isArray(e.details) ? e.details : {};
    const moved = e.kind === "order_updated" && stateName(details.to) && details.from !== details.to;
    return <li key={e.id}>
      <time dateTime={e.occurred_at}>{stampText(e.occurred_at)}</time>
      <span>{moved ? `${stateName(details.from)}, puis ${stateName(details.to)}` : eventNames[e.kind] || e.kind} · <bdi>{e.actor_name}</bdi></span>
    </li>;
  })}</ol>;
}

export function AtelierFinance({ inquiry, revision, status, data, versions }: {
  inquiry: string; revision: number; status: string; data: CaseFinance; versions: AtelierActivity["versions"];
}) {
  const a = data.acceptance, missing = a ? a.deposit_cents - data.paid : 0;
  return <section className="atelierSection" aria-label="Accord et paiements">
    <div className="deskSectionHead"><h2>Accord et paiements</h2></div>
    <div className="atelierCard deskCardParts">
      {status === "acompte" && !data.order && <p role="note" className="deskNote"><strong>Acompte historique — à rapprocher.</strong> Cet ancien statut ne prouve ni accord ni réception d’argent.</p>}
      {!a ? <>
        <p className="deskMuted">{versions.length ? "Aucun accord consigné. Ouvrir WhatsApp ou envoyer un devis ne vaut pas accord." : "Finalisez d’abord un devis. L’accord du client se consigne ensuite ici."}</p>
        {versions.length > 0 && status !== "sans_suite" && <AcceptanceForm inquiry={inquiry} revision={revision} versions={versions} today={data.today} />}
      </> : <>
        <div className="deskVersionHead"><StatusTag state="accepte">V{a.quote_number} acceptée</StatusTag><span className="atelierHint">le {dayText(a.accepted_on)}, consigné par <bdi>{a.actor_name}</bdi></span></div>
        <div className="deskBalanceLine"><span>Reste à encaisser</span><span className="deskBalance" data-balance>{money(data.balance!)}</span></div>
        <Meter data={data} />
        <dl className="atelierFacts">
          <div><dt>Total accepté</dt><dd>{money(a.total_cents)}</dd></div>
          <div><dt>Acompte convenu</dt><dd>{money(a.deposit_cents)}</dd></div>
          <div><dt>Reçu et confirmé</dt><dd>{money(data.paid)}</dd></div>
        </dl>
        {!data.order && <>
          <p className="deskNote">{missing > 0 ? `Il manque ${money(missing)} pour couvrir l’acompte. Aucune commande n’est créée et la fabrication n’est pas lancée.` : "L’acompte est couvert. Confirmez-le pour créer la commande."}</p>
          <DepositForm key={data.paid} inquiry={inquiry} revision={revision} data={data} />
        </>}
        <PaymentForm inquiry={inquiry} data={data} />
        <ReceiptList data={data} />
      </>}
    </div>
  </section>;
}
