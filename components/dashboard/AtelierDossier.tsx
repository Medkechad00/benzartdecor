import { date } from "@/lib/dashboard";
import type { CaseDetails } from "@/lib/atelier";
import type { AtelierActivity } from "@/lib/atelier-workflow";
import type { CaseFinance } from "@/lib/atelier-orders";
import { Transition } from "../AdminActions";
import { BackLink, Chevron, DeskStatus, EmptyDesk, StatusTag, inquiryStatus } from "./Workshop";
import { FollowUps, NextStep, QuoteVersions } from "./AtelierQuoteFollowUps";
import { AtelierFinance, EventList } from "./AtelierFinance";
import { EditAtelierCase } from "./EditAtelierCase";

type Record = {
  id: string;
  reference: string;
  phone: string;
  status: string;
  version: number;
  assigned_to: string | null;
  channel: string;
  source: string;
  created_at: string;
  language: string;
  deposit_received_at: string | null;
  inquiry_events: { occurred_at: string; new_status: string }[];
};
type Sibling = { reference: string; status: string; note: string };

/** Where the case stands, from the strongest fact backwards: order, agreement, sending, finalised quote. */
export function CaseState({ status, activity, finance }: { status: string; activity: AtelierActivity; finance: CaseFinance }) {
  const last = activity.versions[0];
  if (finance.order) return <StatusTag state="commande">Convertie en commande</StatusTag>;
  if (finance.acceptance) return <StatusTag state="accepte">Devis V{finance.acceptance.quote_number} accepté</StatusTag>;
  if (!last || status === "sans_suite" || status === "acompte") return <DeskStatus status={status} />;
  const sent = activity.dispatches.some((s) => s.quote_number === last.number);
  return <StatusTag state={sent ? "envoye" : "finalise"}>Devis V{last.number} {sent ? "envoyé" : "à transmettre"}</StatusTag>;
}

export function InquiryTimeline({ events }: { events: Record["inquiry_events"] }) {
  return <ol className="deskTimeline">
    {events.slice().sort((a, b) => a.occurred_at.localeCompare(b.occurred_at)).map((e, i) =>
      <li key={i}><time dateTime={e.occurred_at}>{date(e.occurred_at)}</time><span>{inquiryStatus(e.new_status)}</span></li>)}
  </ol>;
}

export function AtelierDossier({ record: q, details: d, assignee, siblings, activity, staff, current, finance }: {
  record: Record;
  details: CaseDetails;
  assignee: string;
  siblings: Sibling[];
  activity: AtelierActivity;
  staff: { user_id: string; display_name: string }[];
  current: string;
  finance: CaseFinance;
}) {
  const context = { activity, finance, status: q.status, inquiry: q.id, reference: q.reference, phone: q.phone, contact: d.display_name || q.phone, project: d.project_label, staff, current };
  const facts: [string, string, boolean?][] = [
    ["Modèle ou titre", d.project_label, true],
    ["Brief du client", d.brief, true],
    ["Dimensions", d.dimensions],
    ["Finition", d.finish],
    ["Piètement", d.base],
    ["Livraison", [d.city, d.country].filter(Boolean).join(", ")],
    ["Langue du devis", { fr: "Français", en: "English", ar: "العربية" }[d.language]],
  ];
  return <>
    <BackLink href="/dashboard/demandes/">Demandes</BackLink>
    <header className="deskHeading">
      <div>
        <div className="atelierRecordTitle"><h1 dir="auto">{d.display_name || q.phone}</h1><CaseState status={q.status} activity={activity} finance={finance} /></div>
        <div className="deskRecordLine">
          <bdi>{d.project_label}</bdi><span>{q.reference}</span><bdi>{q.phone}</bdi><span>Responsable : <bdi>{q.assigned_to ? assignee : "non affecté"}</bdi></span>
        </div>
      </div>
    </header>
    <div className="atelierCaseGrid">
      <div className="atelierCaseMain">
        <NextStep {...context} />
        <QuoteVersions {...context} />
        <AtelierFinance inquiry={q.id} revision={q.version} status={q.status} data={finance} versions={activity.versions} />
        <FollowUps {...context} />
        <details className="atelierCard atelierHistory">
          <summary>Historique</summary>
          <InquiryTimeline events={q.inquiry_events} />
          <dl className="atelierFacts">
            <div><dt>Dossier créé</dt><dd>{date(q.created_at)}</dd></div>
            <div><dt>Canal d’origine</dt><dd>{q.channel}</dd></div>
            <div><dt>Source d’origine</dt><dd>{q.source}</dd></div>
          </dl>
          <h3 className="deskGap">Activité de l’atelier</h3>
          <EventList data={finance} />
        </details>
        {!finance.acceptance && <Transition id={q.id} version={q.version} status={q.status} onlyClose />}
      </div>
      <aside className="atelierCaseAside" aria-label="Contexte du dossier">
        <section className="atelierSection">
          <h2>Projet</h2>
          <div className="atelierCard">
            <dl className="atelierFacts">{facts.map(([name, value, long]) => <div key={name} className={long ? "deskFactLong" : undefined}>
              <dt>{name}</dt><dd dir="auto" className={value ? undefined : "deskUnset"}>{value || "À préciser"}</dd>
            </div>)}</dl>
          </div>
        </section>
        <section className="atelierSection">
          <h2>Notes internes</h2>
          <div className="atelierCard"><p className="atelierProse" dir="auto">{d.internal_notes || "Aucune note interne."}</p></div>
        </section>
        <EditAtelierCase inquiry={q.id} revision={q.version} details={{ ...d, assigned_to: q.assigned_to || "" }} staff={staff} />
        <section className="atelierSection">
          <h2>Autres projets du contact</h2>
          <div className="atelierGroup">
            {siblings.length ? <ul className="deskRows">{siblings.map((s) => <li key={s.reference}><a className="deskRow" href={"/dashboard/demandes/" + s.reference + "/"}>
              <span className="deskRowMain"><strong dir="auto" className="deskClamp">{s.note || "Projet historique"}</strong><span>{s.reference} · {inquiryStatus(s.status)}</span></span><span /><Chevron />
            </a></li>)}</ul> : <EmptyDesk>Aucun autre projet enregistré.</EmptyDesk>}
          </div>
          {siblings.length === 5 && <div className="deskSectionFoot"><a className="textlink" href={"/dashboard/demandes/?q=" + encodeURIComponent(q.phone)}>Tous les projets du contact</a></div>}
        </section>
      </aside>
    </div>
  </>;
}
