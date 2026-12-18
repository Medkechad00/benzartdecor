import { date } from "@/lib/dashboard";
import type { CaseDetails } from "@/lib/atelier";
import { statuses } from "@/lib/domain";
import { DeskStatus } from "./Workshop";
import { AtelierQuoteFollowUps } from "./AtelierQuoteFollowUps";
import type { AtelierActivity } from "@/lib/atelier-workflow";
import { Transition } from "../AdminActions";
import { AtelierFinance } from "./AtelierFinance";
import { EditAtelierCase } from "./EditAtelierCase";
import type { CaseFinance } from "@/lib/atelier-orders";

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

export function AtelierDossier({
  record: q,
  details: d,
  assignee,
  siblings,
  activity,
  staff,
  current,
  finance,
}: {
  record: Record;
  details: CaseDetails;
  assignee: string;
  siblings: Sibling[];
  activity: AtelierActivity;
  staff: { user_id: string; display_name: string }[];
  current: string;
  finance: CaseFinance;
}) {
  const latest=activity.versions[0],sent=latest&&activity.dispatches.some(s=>s.quote_number===latest.number);
  return (
    <>
      <a href="/dashboard/demandes/" className="deskBack">
        ← Demandes
      </a>
      <header className="deskHeading atelierRecordHead">
        <div>
          <div className="atelierRecordTitle">
            <h1 dir="auto">{d.display_name || q.phone}</h1>
            {latest&&['nouvelle','devis'].includes(q.status)?<span className="deskStatus" data-state={sent?'devis':'finalise'}>V{latest.number} · {sent?'envoi consigné':'finalisé, envoi non consigné'}</span>:<span className="deskStatus" data-state={q.status}>{finance.order ? "Convertie en commande" : q.status==="acompte" ? "Acompte historique — à rapprocher" : (statuses[q.status as keyof typeof statuses]||q.status)}</span>}
          </div>
          <p className="atelierHint">
            <bdi>{d.project_label}</bdi> · {q.reference}
          </p>
          <p className="atelierHint">
            <bdi>{q.phone}</bdi> · Responsable {assignee}
          </p>
        </div>
      </header>
      <div className="atelierCaseGrid">
        <div className="atelierCaseMain">
          <AtelierFinance inquiry={q.id} revision={q.version} status={q.status} data={finance} versions={activity.versions}/>
          <AtelierQuoteFollowUps
            activity={activity}
            inquiry={q.id}
            reference={q.reference}
            phone={q.phone}
            contact={d.display_name || q.phone}
            project={d.project_label}
            staff={staff}
            current={current}
          />
          {!finance.acceptance && <Transition
            id={q.id}
            version={q.version}
            status={q.status}
            onlyClose
          />}
          <details className="atelierCard atelierHistory">
            <summary>
              Historique · {q.inquiry_events.length} événement
              {q.inquiry_events.length > 1 ? "s" : ""}
            </summary>
            <p>Conversation enregistrée le {date(q.created_at)}.</p>
            {q.inquiry_events
              .slice()
              .sort((a, b) => a.occurred_at.localeCompare(b.occurred_at))
              .map((e, i) => (
                <p key={i}>
                  {date(e.occurred_at)} ·{" "}
                  {statuses[e.new_status as keyof typeof statuses] ||
                    e.new_status}
                </p>
              ))}
            <dl className="atelierFacts">
              <div>
                <dt>Canal d’origine</dt>
                <dd>{q.channel}</dd>
              </div>
              <div>
                <dt>Source d’origine</dt>
                <dd>{q.source}</dd>
              </div>
            </dl>
          </details>
        </div>
        <aside className="atelierCaseAside">
          <EditAtelierCase inquiry={q.id} revision={q.version} details={{...d,assigned_to:q.assigned_to||''}} staff={staff}/>
          <section className="atelierSection">
            <h2>Projet</h2>
            <div className="atelierCard">
              <dl className="atelierFacts">
                {[
                  ["Modèle ou brief", d.project_label],
                  ["Brief du client", d.brief],
                  ["Dimensions", d.dimensions],
                  ["Finition", d.finish],
                  ["Piètement", d.base],
                  ["Pays", d.country],
                  ["Ville", d.city],
                  [
                    "Langue du devis",
                    { fr: "Français", en: "English", ar: "العربية" }[
                      d.language
                    ],
                  ],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd dir="auto">{v || "À préciser"}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
          <section className="atelierSection">
            <h2>Notes internes</h2>
            <div className="atelierCard">
              <p className="atelierProse" dir="auto">
                {d.internal_notes || "Aucune note interne."}
              </p>
            </div>
          </section>
          <section className="atelierSection">
            <h2>Autres projets du contact</h2>
            <div className="atelierGroup">
              {siblings.length ? (
                <ul className="atelierMatches">
                  {siblings.map((s) => (
                    <li key={s.reference}>
                      <a href={"/dashboard/demandes/" + s.reference + "/"}>
                        <strong dir="auto">
                          {s.note || "Projet historique"}
                        </strong>
                        <small>
                          {s.reference} ·{" "}
                          {statuses[s.status as keyof typeof statuses]}
                        </small>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="atelierEmpty">Aucun autre projet enregistré.</p>
              )}
              {siblings.length === 5 && (
                <a
                  className="atelierHint"
                  href={"/dashboard/demandes/?q=" + encodeURIComponent(q.phone)}
                >
                  Tous les projets du contact →
                </a>
              )}
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
