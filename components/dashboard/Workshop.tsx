import { ArrowDownRight, ArrowRight } from "lucide-react";
import { WorkshopPhoto } from "./WorkshopPhoto";
import type { InquirySnapshot } from "@/lib/database";
import { date } from "@/lib/dashboard";
import { categories, statuses, type Model } from "@/lib/domain";
import { translationReady } from "@/lib/languages";

export const modelStatus = { brouillon: "Brouillon", publie: "Publié", retire: "Retiré" };
const sizeLabels = { diametre: "Diamètre", longueur: "Longueur", largeur: "Largeur", cote: "Côté", hauteur: "Hauteur" };
const measureFormatter = new Intl.NumberFormat("fr-MA");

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

export function DeskTitle({ title, eyebrow, action, language }: {
  title: string; eyebrow?: string; action?: React.ReactNode; language?: string;
}) {
  return <div className="deskHeading">
    <div>
      {eyebrow && <p className="deskOverline">{eyebrow}</p>}
      <h1 lang={language} dir={language === "ar" ? "rtl" : "auto"}>{title}</h1>
    </div>
    {action}
  </div>;
}

export function DeskStatus({ status, model = false, converted = false }: { status: string; model?: boolean; converted?: boolean }) {
  const labels: Record<string, string> = model ? modelStatus : statuses;
  return <span className="deskStatus" data-state={status}>{!model && converted ? 'Convertie en commande' : !model && status==='acompte' ? 'Acompte historique — à rapprocher' : labels[status] ?? status}</span>;
}

export function EmptyDesk({ children }: { children: React.ReactNode }) {
  return <div className="deskEmpty"><ArrowDownRight size={26} aria-hidden="true" /><div>{children}</div></div>;
}

type RequestRow = { id: string; reference: string; status: string; created_at: string; snapshot: InquirySnapshot; project_details?: unknown; orders?: {id:string}|null };

export function RequestList({ rows, selected, query = "" }: { rows: RequestRow[]; selected?: string; query?: string }) {
  return <>
    <div className="deskRequestColumns" aria-hidden="true"><span>Demande</span><span>Dimensions</span><span>Statut</span><span>Date</span></div>
    <ul className="deskRequestList">{rows.map((row) => {
    const active = row.reference === selected;
    const details = row.project_details && typeof row.project_details === 'object' ? row.project_details as Record<string,unknown> : {};
    return <li id={`demande-${row.reference}`} key={row.id}>
      <a href={`/dashboard/demandes/${row.reference}/${query ? `?${query}` : ""}`} aria-current={active ? "page" : undefined}>
        <div className="deskRequestName"><strong>{String(details.display_name || details.project_label || row.snapshot.model || "Projet sur mesure")}</strong><small>{row.reference}{details.project_label ? ' · '+String(details.project_label) : ''}</small></div>
        <div className="deskRequestDimensions">{requestMeasurements(row.snapshot) || "Cotes à préciser"}</div>
        <DeskStatus status={row.status} converted={!!row.orders}/>
        <time className="deskRequestDate" dateTime={row.created_at}>{date(row.created_at)}</time>
        <ArrowRight className="deskRequestArrow" size={17} aria-hidden="true" />
      </a>
    </li>;
    })}</ul>
  </>;
}

export function ModelCard({ model, compact = false }: { model: Model; compact?: boolean }) {
  const photo = model.config.images[0];
  const href = `/dashboard/catalogue/${model.id}/`;
  const missing = (["en", "ar"] as const).filter((language) => !translationReady(model, language));
  return <article className={compact ? "deskModelCard deskModelCompact" : "deskModelCard"}>
    <a className="deskModelMain" href={href}>
      <div className="deskModelImage"><WorkshopPhoto path={photo?.path} alt={photo?.alt} lazy /></div>
      <div className="deskModelDetails"><div><span className="deskOverline">{categories[model.category]}</span><h3>{model.name}</h3></div><DeskStatus model status={model.status} /></div>
    </a>
    {!compact && <div className="deskModelFooter">
      {missing.length > 0 && <small>{missing.join(" / ").toUpperCase()} à compléter</small>}
      <a className="textlink" href={`${href}apercu/`}>Aperçu <span aria-hidden="true">↗</span><span className="deskScreenReader"> de {model.name}</span></a>
    </div>}
  </article>;
}
