import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { caseFinance } from "@/lib/atelier-orders";
import { money, productionStates } from "@/lib/atelier-finance";
import { dayText } from "@/lib/desk-format";
import { BackLink, DueDate } from "@/components/dashboard/Workshop";
import { JumpButton, OrderEditor, PaymentForm } from "@/components/dashboard/AtelierForms";
import { EventList, Meter, ReceiptList } from "@/components/dashboard/AtelierFinance";

const labels: Record<string, string> = { model: "Modèle", dimensions: "Dimensions", finish: "Finition", base: "Piètement", country: "Pays", city: "Ville", agreedDetail: "Configuration convenue", agreedDelivery: "Livraison convenue" };

export default async function Page({ params, searchParams }: { params: Promise<{ reference: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ client }, { reference }, filters] = await Promise.all([staff(), params, searchParams]);
  const row = await client.from("orders").select("inquiry_id").eq("reference", reference).maybeSingle();
  if (row.error) throw row.error;
  if (!row.data) notFound();
  const [data, people] = await Promise.all([caseFinance(client, row.data.inquiry_id, filters.paiements), client.rpc("atelier_staff")]);
  if (people.error) throw people.error;
  const o = data.order!, a = data.acceptance!;
  const snapshot = a.project_snapshot as { reference: string; phone: string; details?: { display_name?: string; project_label?: string } };
  const frozen = a.frozen_quote as { agreed_config?: Record<string, unknown>; detail: string; schedule: string };
  const names = productionStates as Record<string, string>, states = Object.keys(names), step = states.indexOf(o.state);
  const delivered = o.state === "livree", next = states[step + 1];
  const dossier = "/dashboard/demandes/" + snapshot.reference + "/";
  const owner = o.assigned_to ? people.data.find((s) => s.user_id === o.assigned_to)?.display_name ?? "membre inactif" : "non affectée";
  const config = Object.entries(frozen.agreed_config || {}).filter((e): e is [string, string] => typeof e[1] === "string" && !!e[1] && e[1] !== frozen.detail && e[1] !== frozen.schedule);
  return <>
    <BackLink href="/dashboard/commandes/">Commandes</BackLink>
    <header className="deskHeading">
      <div>
        <h1 dir="auto">{snapshot.details?.display_name || snapshot.phone}</h1>
        <div className="deskRecordLine"><span>{o.reference}</span>{snapshot.details?.project_label && <bdi>{snapshot.details.project_label}</bdi>}<span>Responsable : <bdi>{owner}</bdi></span></div>
      </div>
      <a className="btn light" href={dossier}>Ouvrir le dossier</a>
    </header>
    <div className="deskStatusPair">
      <section className="atelierCard" aria-label="Avancement">
        <h2>Production</h2>
        <p className="deskStatusValue">{names[o.state]}</p>
        <ol className="deskStepper" data-complete={delivered} aria-hidden="true">{states.map((s, i) => <li key={s} data-done={i <= step} />)}</ol>
        <div className="deskStatusLines">
          <div><span>Étape</span><strong>{step + 1} sur {states.length}{next ? ` · ensuite : ${names[next].toLowerCase()}` : ""}</strong></div>
          <div><span>{delivered ? "Livrée le" : "Livraison"}</span><strong>{delivered ? o.delivered_on ? dayText(o.delivered_on) : "À préciser" : <DueDate on={o.delivery_on} today={data.today} late="Prévue le" unset="À planifier" />}</strong></div>
        </div>
        <div className="deskActions"><JumpButton target="suivi-production">Mettre à jour</JumpButton></div>
      </section>
      <section className="atelierCard" aria-label="Solde">
        <h2>Reste à encaisser</h2>
        <p className="deskStatusValue"><span data-balance>{money(data.balance!)}</span></p>
        <Meter data={data} />
        <div className="deskStatusLines">
          <div><span>Reçu</span><strong>{money(data.paid)} sur {money(a.total_cents)}</strong></div>
          <div><span>Échéance</span><strong>{data.balance === 0 ? "Commande soldée" : <DueDate on={o.balance_due_on} today={data.today} now="Aujourd’hui" />}</strong></div>
        </div>
        {data.balance !== 0 && <div className="deskActions"><JumpButton primary target="saisir-paiement">Saisir un versement</JumpButton></div>}
      </section>
    </div>
    <div className="atelierCaseGrid">
      <div className="atelierCaseMain">
        <section className="atelierSection" id="suivi-production">
          <h2>Suivi de production</h2>
          <div className="atelierCard"><OrderEditor key={o.revision} data={data} staff={people.data} /></div>
        </section>
        <section className="atelierSection" aria-label="Paiements commande">
          <h2>Paiements</h2>
          <div className="atelierCard deskCardParts">
            <ReceiptList data={data} />
            <PaymentForm inquiry={o.inquiry_id} data={data} />
          </div>
        </section>
        <details className="atelierCard atelierHistory">
          <summary>Historique atelier</summary>
          <EventList data={data} />
        </details>
      </div>
      <aside className="atelierCaseAside" aria-label="Accord du client">
        <section className="atelierSection">
          <h2>Accord figé · V{a.quote_number}</h2>
          <div className="atelierCard deskCardParts">
            <p className="atelierHint">Accepté le {dayText(a.accepted_on)}, consigné par <bdi>{a.actor_name}</bdi>. Les devis suivants ne le modifient pas.</p>
            <dl className="atelierFacts">
              <div><dt>Total accepté</dt><dd>{money(a.total_cents)}</dd></div>
              <div><dt>Acompte convenu</dt><dd>{money(a.deposit_cents)}</dd></div>
              <div className="deskFactLong"><dt>Désignation</dt><dd dir="auto">{frozen.detail}</dd></div>
              <div className="deskFactLong"><dt>Destination et délai</dt><dd dir="auto">{frozen.schedule}</dd></div>
              {config.map(([k, v]) => <div key={k} className={v.length > 34 ? "deskFactLong" : undefined}><dt>{labels[k] || k}</dt><dd dir="auto">{v}</dd></div>)}
            </dl>
            <div className="deskActions"><a className="btn light" href={dossier + "devis/?version=" + a.quote_number}>Ouvrir le PDF accepté V{a.quote_number}</a></div>
          </div>
        </section>
      </aside>
    </div>
  </>;
}
