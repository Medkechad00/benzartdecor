"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/web";
import type { AtelierActivity, FollowUp } from "@/lib/atelier-workflow";
type Staff = { user_id: string; display_name: string };
const money = (n: number | null) =>
  n === null
    ? "Montant historique à vérifier"
    : new Intl.NumberFormat("fr-MA").format(n / 100) + " MAD";
const day = (s: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Casablanca",
    dateStyle: "medium",
  }).format(new Date(s.length === 10 ? s + "T12:00:00Z" : s));

function SendForm({
  inquiry,
  version,
  today,
}: {
  inquiry: string;
  version: number;
  today: string;
}) {
  const router = useRouter(),
    key = useRef(""),
    lock = useRef(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [recorded,setRecorded]=useState(false);
  useEffect(() => setReady(true), []);
  return (
    <details className="atelierDisclosure" id={'quote-send-'+version}>
      <summary>Consigner l’envoi de V{version}</summary>
      <form
        className="formstack"
        onChange={() => {
          key.current = "";
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (lock.current) return;
          lock.current = true;
          setBusy(true);
          setError("");
          key.current ||= crypto.randomUUID();
          const sentOn = new FormData(e.currentTarget).get("sentOn");
          try {
            await post("admin/atelier/envoi", {
              key: key.current,
              inquiry,
              version,
              sentOn,
            });
            key.current = "";
            setRecorded(true);
            router.refresh();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            lock.current = false;
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy || !ready || recorded} className="formstack">
          <label>
            Envoyé le · V{version}
            <input
              type="date"
              name="sentOn"
              required
              max={today}
              defaultValue={today}
            />
          </label>
          <p className="atelierHint">
            Déclarez l’envoi effectué par WhatsApp. Le PDF doit être transmis
            manuellement.
          </p>
          <button className="btn yellow">Consigner l’envoi</button>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        {recorded&&<p className="atelierHint">Envoi enregistré.</p>}
      </form>
    </details>
  );
}
function PlanForm({
  inquiry,
  staff,
  current,
}: {
  inquiry: string;
  staff: Staff[];
  current: string;
}) {
  const router = useRouter(),
    key = useRef(""),
    lock = useRef(false),
    form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <details className="atelierDisclosure">
      <summary>Prévoir une relance</summary>
      <form
        ref={form}
        className="formstack"
        onChange={() => {
          key.current = "";
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (lock.current) return;
          lock.current = true;
          setBusy(true);
          setError("");
          key.current ||= crypto.randomUUID();
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          try {
            await post("admin/atelier/relance", {
              key: key.current,
              inquiry,
              ...fields,
            });
            key.current = "";
            form.current?.reset();
            router.refresh();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            lock.current = false;
            setBusy(false);
          }
        }}
      >
        <fieldset className="formstack" disabled={busy || !ready}>
          <div className="atelierFields">
            <label>
              Relancer le
              <input type="date" name="dueOn" required />
            </label>
            <label>
              Responsable de la relance
              <select name="assignedTo" defaultValue={current}>
                {staff.map((s) => (
                  <option key={s.user_id} value={s.user_id}>
                    {s.display_name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Note interne de relance
            <textarea name="note" maxLength={1000} />
          </label>
          <button className="btn yellow">Prévoir la relance</button>
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </form>
    </details>
  );
}
function FollowUpCard({
  task,
  phone,
  project,
  contact,
  today,
}: {
  task: FollowUp;
  phone: string;
  project: string;
  contact: string;
  today: string;
}) {
  const router = useRouter(),
    lock = useRef(false);
  const [message, setMessage] = useState(
    `Bonjour ${contact}, je reviens vers vous au sujet du devis pour ${project}. Avez-vous pu le consulter ? Je reste disponible pour toute question.`,
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div
      className="atelierCard atelierFollowUp"
      id={"relance-" + task.id}
      data-follow-up={task.id}
    >
      <p>
        <strong>
          {day(task.due_on)} · {task.assigned_name}
        </strong>{" "}
        <span className="atelierHint">
          {task.state === "faite"
            ? "Faite"
            : task.due_on < today
              ? "En retard"
              : task.due_on === today
                ? "Aujourd’hui"
                : "À venir"}
        </span>
      </p>
      {task.note && <p dir="auto">{task.note}</p>}
      {task.state === "faite" ? (
        <p className="atelierHint">
          Faite le {day(task.completed_at!)} par {task.completed_by_name}
        </p>
      ) : (
        <>
          <label>
            Message de relance
            <textarea
              value={message}
              disabled={!ready || busy}
              maxLength={2000}
              dir="auto"
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <div className="deskActions">
            <a
              className="btn yellow"
              target="_blank"
              rel="noreferrer"
              href={
                "https://wa.me/" +
                phone.replace(/\D/g, "") +
                "?text=" +
                encodeURIComponent(message)
              }
            >
              Ouvrir WhatsApp ↗
            </a>
            <button
              className="btn light"
              disabled={busy || !ready}
              onClick={async () => {
                if (lock.current) return;
                lock.current = true;
                setBusy(true);
                setError("");
                try {
                  await post("admin/atelier/relance/faite", {
                    id: task.id,
                    expected: task.revision,
                  });
                  router.refresh();
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  lock.current = false;
                  setBusy(false);
                }
              }}
            >
              Marquer la relance faite
            </button>
          </div>
          <p className="atelierHint">
            Ouvrir WhatsApp laisse cette relance ouverte.
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function AtelierQuoteFollowUps({
  activity: a,
  inquiry,
  reference,
  phone,
  contact,
  project,
  staff,
  current,
}: {
  activity: AtelierActivity;
  inquiry: string;
  reference: string;
  phone: string;
  contact: string;
  project: string;
  staff: Staff[];
  current: string;
}) {
  const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);
  const last = a.versions[0],
    latestSent =
      last && a.dispatches.some((s) => s.quote_number === last.number),
    open = a.followups.filter((f) => f.state === "a_faire");
  const message = `Bonjour ${contact}, voici le devis Benzart pour ${project}${last ? " (V" + last.number + ") : " + money(last.total) + ", acompte " + money(last.deposit) : ""}. Je vous transmets le PDF dans la conversation.`;
  return (
    <>
      <section className="atelierCard atelierNext" aria-label="Prochaine étape">
        <h2>
          {!last
            ? "Préparer le devis"
            : !latestSent
              ? "Transmettre le devis V" + last.number
              : open.some((f) => f.due_on <= a.today)
                ? "Reprendre les relances dues"
                : "Suivre le dossier"}
        </h2>
        <p>
          {last
            ? "Finaliser, imprimer ou ouvrir WhatsApp ne consigne aucun envoi."
            : "Enregistrez le brouillon, puis finalisez une version avec les conditions convenues."}
        </p>
        <div className="deskActions">
          {last&&!latestSent&&<button className="btn yellow" disabled={!ready} onClick={()=>{const form=document.getElementById('quote-send-'+last.number) as HTMLDetailsElement|null;if(form){form.open=true;form.scrollIntoView({block:'center',behavior:'smooth'});}}}>Consigner l’envoi de la V{last.number}</button>}
          <a
            className={!last?'btn yellow':'btn light'}
            href={"/dashboard/demandes/" + reference + "/devis/"}
          >
            {last ? "Ouvrir le brouillon" : "Préparer le devis PDF"}
          </a>
          {last && (
            <a
              className="btn light"
              href={
                "/dashboard/demandes/" +
                reference +
                "/devis/?version=" +
                last.number
              }
            >
              Ouvrir le PDF V{last.number}
            </a>
          )}
          <a
            className="btn light"
            href={
              "https://wa.me/" +
              phone.replace(/\D/g, "") +
              "?text=" +
              encodeURIComponent(message)
            }
            target="_blank"
            rel="noreferrer"
          >
            Ouvrir WhatsApp ↗
          </a>
        </div>
        <p className="atelierHint">
          Le PDF n’est pas joint automatiquement au message.
        </p>
      </section>
      <section className="atelierSection" aria-label="Devis et envois">
        <h2>Devis</h2>
        <div className="atelierCard">
          {a.draft && (
            <p className="atelierHint">
              {a.draft.finalized
                ? "Dernier brouillon finalisé"
                : "Brouillon enregistré, non finalisé"}{" "}
              · révision {a.draft.revision}
            </p>
          )}
          {!last && <p>Aucun devis finalisé pour ce dossier.</p>}
          {a.versions.map((v) => (
            <div className="atelierQuoteVersion" key={v.number}>
              <p>
                <strong>
                  V{v.number} · Finalisé le {day(v.finalized_at)}
                </strong>
              </p>
              <p>
                {money(v.total)} · acompte {money(v.deposit)}
              </p>
              <a
                className="textlink"
                href={
                  "/dashboard/demandes/" +
                  reference +
                  "/devis/?version=" +
                  v.number
                }
              >
                PDF V{v.number}
              </a>
              {a.dispatches
                .filter((s) => s.quote_number === v.number)
                .map((s) => (
                  <p className="atelierHint" key={s.id}>
                    Envoi consigné le {day(s.sent_on)} par {s.created_by_name} ·
                    enregistré le {day(s.recorded_at)}
                  </p>
                ))}
              {!a.dispatches.some((s) => s.quote_number === v.number) && (
                <p className="atelierHint">Envoi non consigné</p>
              )}
              <SendForm inquiry={inquiry} version={v.number} today={a.today} />
            </div>
          ))}
        </div>
      </section>
      <section className="atelierSection" aria-label="Relances du dossier">
        <h2>Relances</h2>
        <div className="atelierCard">
          <PlanForm inquiry={inquiry} staff={staff} current={current} />
          {!a.followups.length && (
            <p className="atelierHint">Aucune relance prévue.</p>
          )}
        </div>
        {a.followups.map((f) => (
          <FollowUpCard
            key={f.id}
            task={f}
            phone={phone}
            contact={contact}
            project={project}
            today={a.today}
          />
        ))}
      </section>
    </>
  );
}
