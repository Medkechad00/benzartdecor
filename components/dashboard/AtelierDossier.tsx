import { date } from "@/lib/dashboard";
import type { CaseDetails } from "@/lib/atelier";
import { statuses } from "@/lib/domain";
import { DeskStatus } from "./Workshop";
import { Transition, ContactDate } from "../AdminActions";

type Record = {
  id: string;
  reference: string;
  phone: string;
  status: string;
  version: number;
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
}: {
  record: Record;
  details: CaseDetails;
  assignee: string;
  siblings: Sibling[];
}) {
  return (
    <>
      <a href="/dashboard/demandes/" className="deskBack">
        ← Demandes
      </a>
      <header className="deskHeading atelierRecordHead">
        <div>
          <div className="atelierRecordTitle">
            <h1 dir="auto">{d.display_name || q.phone}</h1>
            <DeskStatus status={q.status} />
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
          <section
            className="atelierCard atelierNext"
            aria-labelledby="atelier-next"
          >
            <h2 id="atelier-next">Préparer le devis</h2>
            <p>
              Retrouvez l’éditeur et les versions PDF du parcours existant pour
              fixer les conditions convenues avec le client.
            </p>
            <a
              className="btn yellow"
              href={"/dashboard/demandes/" + q.reference + "/devis/"}
            >
              Préparer le devis PDF
            </a>
          </section>
          <section className="atelierSection">
            <h2>Conversation WhatsApp</h2>
            <div className="atelierCard">
              <p>
                Reprenez l’échange avec le client. L’ouverture du chat ne
                consigne aucun envoi.
              </p>
              <a
                className="btn light"
                href={
                  "https://wa.me/" +
                  q.phone.slice(1) +
                  "?text=" +
                  encodeURIComponent(
                    "Bonjour, concernant votre projet " +
                      d.project_label +
                      " (" +
                      q.reference +
                      ").",
                  )
                }
                target="_blank"
                rel="noreferrer"
              >
                Ouvrir WhatsApp ↗
              </a>
              {!q.deposit_received_at && (
                <ContactDate id={q.id} version={q.version} />
              )}
            </div>
          </section>
          <section className="atelierSection">
            <h2>Suivi du dossier</h2>
            <div className="atelierCard">
              <p className="atelierHint">
                Les actions de suivi existantes sont conservées. La
                planification des relances, l’accord et la commande seront
                intégrés dans les tranches suivantes.
              </p>
              <Transition id={q.id} version={q.version} status={q.status} />
            </div>
          </section>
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
