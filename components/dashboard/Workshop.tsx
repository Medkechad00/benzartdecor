import { ArrowUpRight, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { WorkshopPhoto } from "./WorkshopPhoto";
import type { InquirySnapshot } from "@/lib/database";
import { dayText, stampDay } from "@/lib/desk-format";
import { categories, statuses, type Model } from "@/lib/domain";
import { translationReady } from "@/lib/languages";

export const modelStatus = { brouillon: "Brouillon", publie: "Publié", retire: "Retiré" };
const sizeLabels = { diametre: "Diamètre", longueur: "Longueur", largeur: "Largeur", cote: "Côté", hauteur: "Hauteur" };
const measureFormatter = new Intl.NumberFormat("fr-FR");

export function requestMeasurements(snapshot: InquirySnapshot) {
  if (!snapshot.model) return snapshot.dimensions;
  const values = Object.entries(sizeLabels).flatMap(([key, label]) => {
    const value = snapshot.dims[key as keyof typeof snapshot.dims];
    return value == null ? [] : [{ key, label, value }];
  });
  if (!values.length) return null;
  const display = (value: number) => measureFormatter.format(value);
  const prefixes: Partial<Record<string, string>> = snapshot.dims.diametre != null ? { diametre: "Ø ", hauteur: "H " } : {};
  const dimensions = values.map(({ key, value }) => (prefixes[key] ?? "") + display(value));
  return <span className="deskMeasures">
    <span aria-hidden="true">{dimensions.join(" × ")} cm</span>
    <span className="deskScreenReader">{values.map(({ label, value }) => `${label} ${display(value)} cm`).join(", ")}</span>
  </span>;
}

export function DeskTitle({ title, lede, action, language }: {
  title: string; lede?: React.ReactNode; action?: React.ReactNode; language?: string;
}) {
  return <header className="deskHeading">
    <div>
      <h1 lang={language} dir={language === "ar" ? "rtl" : "auto"}>{title}</h1>
      {lede && <p>{lede}</p>}
    </div>
    {action}
  </header>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="deskBack" href={href}><ChevronLeft size={18} aria-hidden="true" />{children}</a>;
}

export const inquiryStatus = (status: string, converted = false) =>
  converted ? "Convertie en commande" : status === "acompte" ? "Acompte historique — à rapprocher"
    : statuses[status as keyof typeof statuses] ?? status;

export function StatusTag({ state, children }: { state: string; children: React.ReactNode }) {
  return <span className="deskStatus" data-state={state}>{children}</span>;
}

export function DeskStatus({ status, model = false, converted = false }: { status: string; model?: boolean; converted?: boolean }) {
  return <StatusTag state={converted && !model ? "commande" : status}>
    {model ? modelStatus[status as keyof typeof modelStatus] ?? status : inquiryStatus(status, converted)}
  </StatusTag>;
}

/** A date with its urgency said in words: late rows also carry a clock. */
export function DueDate({ on, today, late = "En retard depuis le", now = "Aujourd’hui", ahead = "Le", unset = "À préciser" }: {
  on: string | null; today: string; late?: string; now?: string; ahead?: string; unset?: string;
}) {
  if (!on) return <span className="deskWhen">{unset}</span>;
  if (on < today) return <span className="deskWhen deskLate"><Clock size={14} aria-hidden="true" />{late} {dayText(on)}</span>;
  return <span className="deskWhen">{on === today ? now : `${ahead} ${dayText(on)}`}</span>;
}

export function EmptyDesk({ title, children, large = false, action }: {
  title?: string; children?: React.ReactNode; large?: boolean; action?: React.ReactNode;
}) {
  return <div className="deskEmpty" data-large={large}>
    {title && <strong>{title}</strong>}
    {children && <p>{children}</p>}
    {action}
  </div>;
}

/** One queue failed to load; the rest of the page stays usable. */
export function LoadProblem({ children }: { children: React.ReactNode }) {
  return <div className="deskProblem" role="alert"><p>{children}</p><a href="">Réessayer</a></div>;
}

export function Chevron() {
  return <ChevronRight size={18} aria-hidden="true" />;
}

type RequestRow = { id: string; reference: string; status: string; created_at: string; snapshot: InquirySnapshot; project_details?: unknown; orders?: {id:string}|null };

export function RequestList({ rows, query = "", compact = false }: { rows: RequestRow[]; query?: string; compact?: boolean }) {
  return <div className={compact ? undefined : "deskTable"}>
    {!compact && <div className="deskColumns" aria-hidden="true"><span>Client et projet</span><span>Dimensions</span><span>Statut</span><span className="end">Reçue le</span><span /></div>}
    <ul className="deskRows">{rows.map((row) => {
      const details = row.project_details && typeof row.project_details === "object" ? row.project_details as Record<string, unknown> : {};
      const project = String(details.project_label || row.snapshot.model || "Projet sur mesure");
      const name = String(details.display_name || project);
      const received = <time dateTime={row.created_at}>{stampDay(row.created_at)}</time>;
      return <li id={`demande-${row.reference}`} key={row.id}>
        <a className="deskRow" href={`/dashboard/demandes/${row.reference}/${query ? `?${query}` : ""}`}>
          <span className="deskRowMain">
            <strong dir="auto">{name}</strong>
            <span>{name !== project && <><bdi>{project}</bdi> · </>}<span className="deskRef">{row.reference}</span></span>
          </span>
          {compact ? <span className="deskRowSide"><span>{received}</span></span> : <>
            <span className="deskCell">{requestMeasurements(row.snapshot) || "Cotes à préciser"}</span>
            <span className="deskCell top"><DeskStatus status={row.status} converted={!!row.orders} /></span>
            <span className="deskCell end">{received}</span>
          </>}
          <Chevron />
        </a>
      </li>;
    })}</ul>
  </div>;
}

export function ModelCard({ model }: { model: Model }) {
  const photo = model.config.images[0];
  const href = `/dashboard/catalogue/${model.id}/`;
  const missing = (["en", "ar"] as const).filter((language) => !translationReady(model, language));
  return <article className="deskModelCard">
    <a className="deskModelMain" href={href}>
      <div className="deskModelImage"><WorkshopPhoto path={photo?.path} alt={photo?.alt} lazy /></div>
      <div className="deskModelDetails"><div><h3 dir="auto">{model.name}</h3><span className="atelierHint">{categories[model.category]}</span></div><DeskStatus model status={model.status} /></div>
    </a>
    <div className="deskModelFooter">
      {missing.length > 0 && <span>{missing.join(" / ").toUpperCase()} à compléter</span>}
      <a className="textlink" href={`${href}apercu/`}>Aperçu<span className="deskScreenReader"> de {model.name}</span> <ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
  </article>;
}
