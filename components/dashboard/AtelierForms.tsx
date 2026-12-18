"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, MessageCircle } from "lucide-react";
import { post } from "@/lib/web";
import { dayText } from "@/lib/desk-format";
import { money, productionStates } from "@/lib/atelier-finance";
import type { CaseFinance } from "@/lib/atelier-orders";
import type { AtelierActivity, FollowUp } from "@/lib/atelier-workflow";
import { Problem, failure, type Failure } from "./Problem";

type Staff = { user_id: string; display_name: string };

/**
 * One write, one idempotency key. The key survives an interrupted request, so a
 * retry cannot record twice; it changes only when the content changes.
 * Success is shown only after the server has answered.
 */
export function MutationForm({ action, payload, children, label }: {
  action: string; payload: (fields: FormData) => object; children: ReactNode; label: string;
}) {
  const router = useRouter(), key = useRef(""), lock = useRef(false);
  const [ready, setReady] = useState(false), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const [problem, setProblem] = useState<Failure>();
  useEffect(() => setReady(true), []);
  return <form className="formstack" aria-busy={busy} onChange={() => { key.current = ""; setDone(false); }} onSubmit={async (e) => {
    e.preventDefault();
    if (lock.current) return;
    const fields = new FormData(e.currentTarget);
    lock.current = true;
    setBusy(true);
    setProblem(undefined);
    key.current ||= crypto.randomUUID();
    try {
      await post(action, { key: key.current, ...payload(fields) });
      setDone(true);
      key.current = "";
      router.refresh();
    } catch (error) {
      setProblem(failure(error));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }}>
    <fieldset className="formstack" disabled={!ready || busy || done}>
      {children}
      <button className="btn yellow">{busy ? "Enregistrement…" : label}</button>
    </fieldset>
    <Problem value={problem} />
    {done && <p role="status" className="deskDone"><Check size={16} aria-hidden="true" /> Enregistré.</p>}
  </form>;
}

/** Opens a folded form elsewhere on the page and moves focus to it. */
export function JumpButton({ target, children, primary = false }: { target: string; children: ReactNode; primary?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <button type="button" className={primary ? "btn yellow" : "btn light"} disabled={!ready} onClick={() => {
    const panel = document.getElementById(target);
    if (!panel) return;
    if (panel instanceof HTMLDetailsElement) panel.open = true;
    panel.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    panel.querySelector<HTMLElement>("summary, input, select, textarea")?.focus({ preventScroll: true });
  }}>{children}</button>;
}

const receipt = (f: FormData) => ({
  amount: String(f.get("amount")).trim(), receivedOn: String(f.get("receivedOn")),
  method: String(f.get("method")), reference: String(f.get("reference") || ""),
});
function ReceiptFields({ today }: { today: string }) {
  return <div className="atelierFields">
    <label>Montant reçu (MAD)<input name="amount" inputMode="decimal" autoComplete="off" required pattern="[0-9]+([.,][0-9]{1,2})?" title="Un montant en MAD, par exemple 5400 ou 5400,50" /></label>
    <label>Reçu le<input type="date" name="receivedOn" required max={today} defaultValue={today} /></label>
    <label>Moyen de paiement<select name="method"><option value="virement">Virement</option><option value="especes">Espèces</option><option value="autre">Autre</option></select></label>
    <label>Référence du paiement (facultative)<input name="reference" maxLength={120} autoComplete="off" /></label>
  </div>;
}

export function PaymentForm({ inquiry, data }: { inquiry: string; data: CaseFinance }) {
  if (!data.acceptance || data.balance === 0) return null;
  return <details className="atelierDisclosure" id="saisir-paiement" key={data.receiptCount}>
    <summary>Enregistrer un paiement{data.order ? "" : " partiel"}</summary>
    <MutationForm action="admin/atelier/paiement" payload={(f) => ({ inquiry, receipt: receipt(f) })} label="Enregistrer le paiement">
      <ReceiptFields today={data.today} />
      <p className="atelierHint">Uniquement un versement déjà reçu. Solde restant : {money(data.balance!)}. {data.order ? "La production et la livraison ne changent pas." : "Cette action ne crée pas la commande."}</p>
    </MutationForm>
  </details>;
}

export function AcceptanceForm({ inquiry, revision, versions, today }: { inquiry: string; revision: number; versions: AtelierActivity["versions"]; today: string }) {
  return <details className="atelierDisclosure" id="accord-client">
    <summary>Consigner l’accord client</summary>
    <MutationForm action="admin/atelier/acceptation" label="Enregistrer l’acceptation" payload={(f) => ({
      inquiry, expected: revision, version: Number(f.get("version")), acceptedOn: String(f.get("acceptedOn")), confirmed: f.get("confirmed") === "on",
    })}>
      <label>Version acceptée<select name="version" required defaultValue="">
        <option value="" disabled>Choisir la version convenue</option>
        {versions.map((v) => <option key={v.number} value={v.number}>V{v.number} · {v.total === null ? "Montant historique" : money(v.total)} · acompte {v.deposit === null ? "à vérifier" : money(v.deposit)}</option>)}
      </select></label>
      <label>Accord reçu le<input name="acceptedOn" type="date" required max={today} defaultValue={today} /></label>
      <label className="atelierCheck"><input type="checkbox" name="confirmed" required /><span>Le client a explicitement accepté cette version. Je consigne cet accord.</span></label>
      <p className="atelierHint">Cette version devient la référence de la commande. Un nouveau devis ne la remplacera pas.</p>
    </MutationForm>
  </details>;
}

export function DepositForm({ inquiry, revision, data }: { inquiry: string; revision: number; data: CaseFinance }) {
  const required = data.acceptance!.deposit_cents;
  const [withReceipt, setWithReceipt] = useState(data.paid < required);
  return <details className="atelierDisclosure" id="confirmer-acompte">
    <summary>Confirmer l’acompte et créer la commande</summary>
    <label className="atelierCheck"><input type="checkbox" checked={withReceipt} onChange={(e) => setWithReceipt(e.target.checked)} /><span>Enregistrer un reçu avec cette confirmation</span></label>
    <MutationForm action="admin/atelier/acompte" label="Confirmer l’acompte reçu" payload={(f) => ({ inquiry, expected: revision, receipt: withReceipt ? receipt(f) : null })}>
      {withReceipt && <ReceiptFields today={data.today} />}
      <p className="atelierHint">Acompte convenu : {money(required)}. Déjà reçu : {money(data.paid)}. La commande est créée seulement si l’acompte est couvert.</p>
    </MutationForm>
  </details>;
}

const steps = Object.keys(productionStates) as (keyof typeof productionStates)[];
/** Render with the order revision as `key`, so saved values replace the form. */
export function OrderEditor({ data, staff }: { data: CaseFinance; staff: Staff[] }) {
  const o = data.order!, index = steps.indexOf(o.state as keyof typeof productionStates);
  const [state, setState] = useState(o.state);
  const delivered = o.state === "livree";
  return <MutationForm action="admin/atelier/commande" label="Enregistrer le suivi de commande" payload={(f) => ({
    order: o.id, expected: o.revision, state: String(f.get("state")), assigned: String(f.get("assigned")) || null,
    dates: Object.fromEntries(["productionDueOn", "deliveryOn", "deliveredOn", "balanceDueOn"].map((k) => [k, String(f.get(k) || "")])),
  })}>
    <div className="atelierFields">
      <label>État de production<select name="state" value={state} onChange={(e) => setState(e.target.value)}>
        {steps.filter((_, i) => i === index || i === index + 1).map((s) => <option key={s} value={s}>{productionStates[s]}</option>)}
      </select></label>
      <label>Responsable commande<select name="assigned" defaultValue={o.assigned_to || ""}>
        <option value="">Non affectée</option>
        {o.assigned_to && !staff.some((s) => s.user_id === o.assigned_to) && <option value={o.assigned_to}>Membre inactif — réaffecter</option>}
        {staff.map((s) => <option key={s.user_id} value={s.user_id}>{s.display_name}</option>)}
      </select></label>
      <label>Cible fabrication<input type="date" name="productionDueOn" defaultValue={o.production_due_on || ""} /></label>
      <label>Livraison planifiée le<input type="date" name="deliveryOn" required={state === "livraison_planifiee"} readOnly={delivered} defaultValue={o.delivery_on || ""} /></label>
      <label>Livraison effectuée le<input type="date" name="deliveredOn" required={state === "livree"} readOnly={delivered} max={data.today} defaultValue={o.delivered_on || ""} /></label>
      <label>Échéance du solde<input type="date" name="balanceDueOn" defaultValue={o.balance_due_on || ""} /></label>
    </div>
    <p className="atelierHint">{delivered
      ? "Les dates de livraison sont définitives."
      : "Une étape à la fois. Planifier la livraison demande une date ; la déclarer livrée demande la date effective."} Aucune étape ne règle le solde.</p>
  </MutationForm>;
}

export function SendForm({ inquiry, version, today }: { inquiry: string; version: number; today: string }) {
  return <details className="atelierDisclosure" id={"quote-send-" + version}>
    <summary>Consigner l’envoi de V{version}</summary>
    <MutationForm action="admin/atelier/envoi" payload={(f) => ({ inquiry, version, sentOn: f.get("sentOn") })} label="Consigner l’envoi">
      <label>Envoyé le · V{version}<input type="date" name="sentOn" required max={today} defaultValue={today} /></label>
      <p className="atelierHint">À remplir après avoir transmis vous-même le PDF dans WhatsApp.</p>
    </MutationForm>
  </details>;
}

export function PlanForm({ inquiry, staff, current }: { inquiry: string; staff: Staff[]; current: string }) {
  return <details className="atelierDisclosure">
    <summary>Prévoir une relance</summary>
    <MutationForm action="admin/atelier/relance" payload={(f) => ({ inquiry, ...Object.fromEntries(f) })} label="Prévoir la relance">
      <div className="atelierFields">
        <label>Relancer le<input type="date" name="dueOn" required /></label>
        <label>Responsable de la relance<select name="assignedTo" defaultValue={current}>{staff.map((s) => <option key={s.user_id} value={s.user_id}>{s.display_name}</option>)}</select></label>
      </div>
      <label>Note interne de relance<textarea name="note" maxLength={1000} dir="auto" /></label>
    </MutationForm>
  </details>;
}

export function FollowUpCard({ task, phone, project, contact, today, completed }: {
  task: FollowUp; phone: string; project: string; contact: string; today: string; completed?: string;
}) {
  const router = useRouter(), lock = useRef(false);
  const [message, setMessage] = useState(`Bonjour ${contact}, je reviens vers vous au sujet du devis pour ${project}. Avez-vous pu le consulter ? Je reste disponible pour toute question.`);
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState<Failure>(), [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const done = task.state === "faite";
  const [state, label] = done ? ["faite", "Faite"] : task.due_on < today ? ["retard", "En retard"] : task.due_on === today ? ["attente", "Aujourd’hui"] : ["a_lancer", "À venir"];
  async function complete() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setProblem(undefined);
    try {
      await post("admin/atelier/relance/faite", { id: task.id, expected: task.revision });
      router.refresh();
    } catch (error) {
      setProblem(failure(error));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return <article className="atelierFollowUp" id={"relance-" + task.id} data-follow-up={task.id} aria-busy={busy}>
    <div className="deskVersionHead">
      <strong>{dayText(task.due_on)}</strong>
      <span className="deskStatus" data-state={state}>{label}</span>
      <bdi className="atelierHint">{task.assigned_name}</bdi>
    </div>
    {task.note && <p dir="auto">{task.note}</p>}
    {done ? <p className="atelierHint">{completed}</p> : <>
      <label>Message de relance<textarea value={message} disabled={!ready || busy} maxLength={2000} dir="auto" onChange={(e) => setMessage(e.target.value)} /></label>
      <div className="deskActions">
        <a className="btn light" target="_blank" rel="noreferrer" href={"https://wa.me/" + phone.replace(/\D/g, "") + "?text=" + encodeURIComponent(message)}><MessageCircle size={17} aria-hidden="true" /> Ouvrir WhatsApp</a>
        <button type="button" className="btn light" disabled={busy || !ready} onClick={complete}><Check size={17} aria-hidden="true" /> Marquer la relance faite</button>
      </div>
      <p className="atelierHint">Ouvrir WhatsApp laisse cette relance ouverte.</p>
      <Problem value={problem} />
    </>}
  </article>;
}
