import { MessageCircle } from "lucide-react";
import type { AtelierActivity } from "@/lib/atelier-workflow";
import type { CaseFinance } from "@/lib/atelier-orders";
import { mad, dayText, stampDay } from "@/lib/desk-format";
import { FollowUpCard, JumpButton, PlanForm, SendForm } from "./AtelierForms";
import { EmptyDesk, StatusTag } from "./Workshop";

const amount = (cents: number | null) => cents === null ? "montant historique à vérifier" : mad(cents);

export type CaseContext = {
  activity: AtelierActivity; finance: CaseFinance; status: string; inquiry: string; reference: string; phone: string;
  contact: string; project: string; staff: { user_id: string; display_name: string }[]; current: string;
};

/** The one action this case is waiting for, with the others kept quiet beside it. */
export function NextStep({ activity: a, finance, status, reference, phone, contact, project }: CaseContext) {
  const last = a.versions[0], sent = last && a.dispatches.some((s) => s.quote_number === last.number);
  const due = a.followups.find((f) => f.state === "a_faire" && f.due_on <= a.today);
  const { acceptance, order } = finance, base = "/dashboard/demandes/" + reference + "/";
  const closed = status === "sans_suite" && !acceptance;
  const message = `Bonjour ${contact}, voici le devis Benzart pour ${project}${last ? " (V" + last.number + ") : " + amount(last.total) + ", acompte " + amount(last.deposit) : ""}. Je vous transmets le PDF dans la conversation.`;
  let title: string, text: string, action: React.ReactNode = null;
  if (order) {
    title = "Suivre la commande";
    text = finance.balance ? `Reste à encaisser : ${mad(finance.balance)}. La production et les paiements se suivent dans la commande.` : "La commande est entièrement réglée.";
    action = <a className="btn yellow" href={"/dashboard/commandes/" + order.reference + "/"}>Ouvrir {order.reference}</a>;
  } else if (acceptance) {
    title = `Confirmer l’acompte de la V${acceptance.quote_number}`;
    text = "La commande est créée quand l’acompte convenu est reçu et confirmé.";
    action = <JumpButton primary target="confirmer-acompte">Confirmer un versement</JumpButton>;
  } else if (closed) {
    title = "Dossier classé sans suite";
    text = "Aucune action n’est attendue. L’historique reste consultable.";
  } else if (!last) {
    title = "Préparer le devis";
    text = a.draft ? "Un brouillon est enregistré. Finalisez-le pour obtenir le PDF." : "Saisissez le prix, la livraison et le délai convenus, puis finalisez une version.";
    action = <a className="btn yellow" href={base + "devis/"}>Préparer le devis PDF</a>;
  } else if (!sent) {
    title = `Transmettre le devis V${last.number}`;
    text = "Envoyez le PDF dans WhatsApp, puis consignez l’envoi. Ouvrir WhatsApp n’enregistre rien.";
    action = <JumpButton primary target={"quote-send-" + last.number}>Consigner l’envoi de la V{last.number}</JumpButton>;
  } else if (due) {
    title = "Faire la relance due";
    text = `Prévue le ${dayText(due.due_on)}. Marquez-la faite après votre message.`;
    action = <JumpButton primary target={"relance-" + due.id}>Voir la relance</JumpButton>;
  } else {
    title = "Attendre la réponse du client";
    text = `La V${last.number} est envoyée. Consignez l’accord dès qu’il est explicite, ou prévoyez une relance.`;
    action = <JumpButton primary target="accord-client">Saisir l’accord reçu</JumpButton>;
  }
  return <section className="atelierCard atelierNext" aria-label="Prochaine étape">
    <h2>{title}</h2>
    <p>{text}</p>
    <div className="deskActions">
      {action}
      <a className="btn light" href={"https://wa.me/" + phone.replace(/\D/g, "") + (last && !acceptance && !closed ? "?text=" + encodeURIComponent(message) : "")} target="_blank" rel="noreferrer"><MessageCircle size={17} aria-hidden="true" /> Ouvrir WhatsApp</a>
      {last && !order && <a className="btn light" href={base + "devis/?version=" + last.number}>Ouvrir le PDF V{last.number}</a>}
    </div>
  </section>;
}

export function QuoteVersions({ activity: a, finance, inquiry, reference }: CaseContext) {
  const base = "/dashboard/demandes/" + reference + "/devis/", accepted = finance.acceptance?.quote_number;
  return <section className="atelierSection" aria-label="Devis et envois">
    <div className="deskSectionHead"><h2>Devis</h2></div>
    <div className="atelierGroup">
      {a.draft && !a.draft.finalized && <div className="atelierQuoteVersion">
        <div className="deskVersionHead"><strong>Brouillon</strong><StatusTag state="brouillon">Non finalisé</StatusTag></div>
        <p className="atelierHint">Visible par l’équipe seulement. Le client ne peut pas l’accepter.</p>
      </div>}
      {!a.versions.length && !a.draft && <EmptyDesk>Aucun devis pour ce dossier.</EmptyDesk>}
      {a.versions.map((v) => {
        const dispatches = a.dispatches.filter((s) => s.quote_number === v.number);
        return <div className="atelierQuoteVersion" key={v.number}>
          <div className="deskVersionHead">
            <strong>V{v.number}</strong>
            {accepted === v.number && <StatusTag state="accepte">Acceptée</StatusTag>}
            <StatusTag state={dispatches.length ? "envoye" : "finalise"}>{dispatches.length ? "Envoyée" : "Finalisée"}</StatusTag>
            <span className="deskAmount">{amount(v.total)}</span>
          </div>
          <p className="atelierHint">Finalisée le {stampDay(v.finalized_at)} · acompte {amount(v.deposit)}</p>
          {dispatches.map((s) => <p className="atelierHint" key={s.id}>Envoi consigné le {dayText(s.sent_on)} par <bdi>{s.created_by_name}</bdi></p>)}
          {!dispatches.length && <p className="atelierHint">Envoi non consigné</p>}
          {accepted !== undefined && v.number > accepted && <p className="atelierHint">La V{accepted} reste la version acceptée.</p>}
          <div className="deskVersionFoot">
            <a className="textlink" href={base + "?version=" + v.number}>PDF V{v.number}</a>
            <SendForm key={dispatches.length} inquiry={inquiry} version={v.number} today={a.today} />
          </div>
        </div>;
      })}
    </div>
    {(a.versions.length > 0 || a.draft) && <div className="deskSectionFoot"><a className="textlink" href={base}>Ouvrir le brouillon</a></div>}
  </section>;
}

export function FollowUps({ activity: a, inquiry, phone, contact, project, staff, current }: CaseContext) {
  const open = a.followups.filter((f) => f.state === "a_faire"), done = a.followups.filter((f) => f.state !== "a_faire").reverse();
  return <section className="atelierSection" aria-label="Relances du dossier">
    <div className="deskSectionHead"><h2>Relances</h2></div>
    <div className="atelierGroup">
      <div className="deskGroupForm"><PlanForm key={a.followups.length} inquiry={inquiry} staff={staff} current={current} /></div>
      {[...open, ...done].map((f) => <FollowUpCard key={f.id} task={f} phone={phone} contact={contact} project={project} today={a.today}
        completed={f.completed_at ? `Faite le ${stampDay(f.completed_at)} par ${f.completed_by_name}` : undefined} />)}
    </div>
  </section>;
}
