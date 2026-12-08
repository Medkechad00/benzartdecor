import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { settings } from "@/lib/db";
import { orderConditions } from "@/lib/order-content-data";
import { quotePaper, quoteSelection } from "@/lib/quote-paper";
import { quotePaperSchema, type QuoteFields } from "@/lib/quote";
import type { Language } from "@/lib/languages";
import { PrintableQuote } from "@/components/PrintableQuote";
import { PrintQuoteButton, QuoteEditor } from "./editor";

const dateLabel = (value: string | Date, lang: Language = "fr") =>
  new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "Africa/Casablanca" }).format(new Date(value));
const quoteFields = (row: { detail: string; schedule: string; table_cents: number | null; delivery_cents: number | null }): QuoteFields =>
  ({ detail: row.detail, schedule: row.schedule, tableCents: row.table_cents, deliveryCents: row.delivery_cents });

export default async function Page({ params, searchParams }: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ client }, { reference }, filters] = await Promise.all([staff(), params, searchParams]);
  const request = await client.from("inquiries").select("id,snapshot,language").eq("reference", reference).maybeSingle();
  if (request.error) throw request.error;
  if (!request.data) notFound();
  const inquiry = request.data;
  const selected = filters.version ? Number(filters.version) : null;
  if (selected !== null && (!/^[1-9][0-9]*$/.test(filters.version!) || selected > 2147483647)) notFound();
  const [history, archived, draft, contacts, terms] = await Promise.all([
    client.from("inquiry_quote_versions").select("number,finalized_at").eq("inquiry_id", inquiry.id).order("number", { ascending: false }),
    selected === null ? null : client.from("inquiry_quote_versions").select("*").eq("inquiry_id", inquiry.id).eq("number", selected).maybeSingle(),
    selected !== null ? null : client.from("inquiry_quote_drafts").select("*").eq("inquiry_id", inquiry.id).maybeSingle(),
    selected !== null ? null : settings(),
    selected !== null ? null : orderConditions(),
  ]);
  if (history.error || archived?.error || draft?.error) throw history.error || archived?.error || draft?.error;
  if (selected !== null && !archived?.data) notFound();

  const dossier = "/dashboard/demandes/" + reference + "/";
  const query = new URLSearchParams();
  for (const key of ["statut", "source", "apres", "id"]) if (typeof filters[key] === "string") query.set(key, filters[key]);
  const suffix = query.size ? "?" + query.toString() : "";
  const draftHref = dossier + "devis/" + suffix;
  const versionHref = draftHref + (query.size ? "&" : "?") + "version=";
  const next = (history.data[0]?.number ?? 0) + 1;
  const version = archived?.data;

  return <>
    <div className="quoteControls quoteNavigation">
      <a className="deskBack" href={dossier + suffix}>← Retour au dossier</a>
      <h1><span>{version ? "Devis finalisé · V" + version.number : "Préparer le devis PDF"}</span></h1>
      {version ? <>
        <p>Version du {dateLabel(version.finalized_at)}. Après transmission au client, marquez le devis envoyé depuis le dossier.</p>
        <div className="deskActions">
          <PrintQuoteButton />
          <a className="btn light" href={draftHref}>Ouvrir le brouillon</a>
        </div>
      </> : <p>Enregistrez les conditions convenues dans le brouillon. Finalisez une version pour l’imprimer et la retrouver plus tard.</p>}
      {history.data.length > 0 && <nav className="quoteHistory" aria-label="Versions finalisées">
        {history.data.map(({ number, finalized_at }) => <a key={number} className="textlink" href={versionHref + number}
          aria-current={number === selected ? "page" : undefined}>V{number} · {dateLabel(finalized_at)}</a>)}
      </nav>}
    </div>
    {version ? (() => {
      const paper = quotePaperSchema.parse(version.paper);
      return <PrintableQuote paper={paper} fields={quoteFields(version)} date={dateLabel(version.finalized_at, paper.lang)} version={version.number} />;
    })() : <QuoteEditor
      key={reference}
      paper={quotePaper(reference, inquiry.snapshot, inquiry.language, contacts!.email, terms!.depositPercent)}
      fields={draft?.data ? quoteFields(draft.data) : {
        detail: quoteSelection(inquiry.snapshot, inquiry.language), schedule: "", tableCents: null, deliveryCents: null,
      }}
      revision={draft?.data?.revision ?? 0} finalized={draft?.data?.finalized ?? false}
      next={next} date={dateLabel(new Date(), inquiry.language)} versionHref={versionHref}
    />}
  </>;
}
