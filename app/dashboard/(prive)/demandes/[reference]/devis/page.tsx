import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { settings } from "@/lib/db";
import { orderConditions } from "@/lib/order-content-data";
import { quotePaper, quoteSelection } from "@/lib/quote-paper";
import {
  quotePaperSchema,
  depositSchema,
  quoteDate as dateLabel,
  type QuoteFields,
} from "@/lib/quote";
import { PrintableQuote } from "@/components/PrintableQuote";
import { PrintQuoteButton, QuoteEditor } from "./editor";
import { phase } from "@/lib/flow-trace";
import { BackLink, StatusTag } from "@/components/dashboard/Workshop";
import { dayText, stampDay } from "@/lib/desk-format";

const quoteFields = (row: {
  detail: string;
  schedule: string;
  table_cents: number | null;
  delivery_cents: number | null;
}): QuoteFields => ({
  detail: row.detail,
  schedule: row.schedule,
  tableCents: row.table_cents,
  deliveryCents: row.delivery_cents,
});

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ client }, { reference }, filters] = await Promise.all([
    staff(),
    params,
    searchParams,
  ]);
  const request = await phase("quote.inquiry", () =>
    client
      .from("inquiries")
      .select("id,snapshot,language,project_details")
      .eq("reference", reference)
      .maybeSingle(),
  );
  if (request.error) throw request.error;
  if (!request.data) notFound();
  const inquiry = request.data;
  const selected = filters.version ? Number(filters.version) : null;
  if (
    selected !== null &&
    (!/^[1-9][0-9]*$/.test(filters.version!) || selected > 2147483647)
  )
    notFound();
  const [history, archived, draft, contacts, terms, dispatches, acceptance] = await phase(
    "quote.reads",
    () =>
      Promise.all([
        client
          .from("inquiry_quote_versions")
          .select("number,finalized_at")
          .eq("inquiry_id", inquiry.id)
          .order("number", { ascending: false }),
        selected === null
          ? null
          : client
              .from("inquiry_quote_versions")
              .select("*")
              .eq("inquiry_id", inquiry.id)
              .eq("number", selected)
              .maybeSingle(),
        selected !== null
          ? null
          : client
              .from("inquiry_quote_drafts")
              .select("*")
              .eq("inquiry_id", inquiry.id)
              .maybeSingle(),
        selected !== null ? null : settings(),
        selected !== null ? null : orderConditions(),
        client.from("quote_dispatches").select("quote_number,sent_on").eq("inquiry_id", inquiry.id).order("recorded_at", { ascending: false }),
        client.from("quote_acceptances").select("quote_number,accepted_on").eq("inquiry_id", inquiry.id).maybeSingle(),
      ]),
  );
  const unavailable = history.error || archived?.error || draft?.error || dispatches.error || acceptance.error;
  if (unavailable) throw unavailable;
  if (selected !== null && !archived?.data) notFound();

  const dossier = "/dashboard/demandes/" + reference + "/";
  const query = new URLSearchParams();
  for (const key of ["statut", "source", "apres", "id"])
    if (typeof filters[key] === "string") query.set(key, filters[key]);
  const suffix = query.size ? "?" + query.toString() : "";
  const draftHref = dossier + "devis/" + suffix;
  const versionHref = draftHref + (query.size ? "&" : "?") + "version=";
  const next = (history.data[0]?.number ?? 0) + 1;
  const version = archived?.data;
  const accepted = acceptance.data;
  const sentOn = (number: number) => dispatches.data!.find((s) => s.quote_number === number)?.sent_on;
  const details = inquiry.project_details && typeof inquiry.project_details === "object" && !Array.isArray(inquiry.project_details) ? inquiry.project_details : {};
  const customer = String(details.display_name || details.project_label || inquiry.snapshot.model || "");
  const paper = version && quotePaperSchema.parse(version.paper);

  return <>
    <div className="deskQuoteChrome">
      <BackLink href={dossier + suffix}>Retour au dossier</BackLink>
      <header className="deskHeading">
        <div>
          <h1>{version ? "Devis V" + version.number : "Brouillon du devis"}</h1>
          <div className="deskRecordLine">{customer && <bdi>{customer}</bdi>}<span>{reference}</span></div>
        </div>
      </header>
      {history.data!.length > 0 && <nav className="quoteHistory" aria-label="Versions finalisées">
        {history.data!.map(({ number, finalized_at }) => {
          const state = accepted?.quote_number === number ? ["accepte", "Acceptée"] : sentOn(number) ? ["envoye", "Envoyée"] : ["finalise", "Finalisée"];
          return <a key={number} href={versionHref + number} aria-current={number === selected ? "page" : undefined}>
            <strong>V{number}</strong><StatusTag state={state[0]}>{state[1]}</StatusTag><span className="atelierHint">{stampDay(finalized_at)}</span>
          </a>;
        })}
      </nav>}
      {version && <section className="atelierCard deskVersionBanner" aria-label={"État de la V" + version.number}>
        <div>
          <div className="deskVersionHead">
            <StatusTag state="finalise">Finalisée le {stampDay(version.finalized_at)}</StatusTag>
            {sentOn(version.number) && <StatusTag state="envoye">Envoyée le {dayText(sentOn(version.number)!)}</StatusTag>}
            {accepted?.quote_number === version.number && <StatusTag state="accepte">Acceptée le {dayText(accepted.accepted_on)}</StatusTag>}
          </div>
          <p className="deskMuted">{accepted && accepted.quote_number !== version.number
            ? `La V${accepted.quote_number} reste la version acceptée par le client. Cette V${version.number} ne modifie ni l’accord ni la commande.`
            : sentOn(version.number) ? "Cette version est figée. Pour changer les conditions, finalisez une nouvelle version depuis le brouillon."
            : "Imprimer ne consigne aucun envoi. Après l’avoir transmise au client, consignez l’envoi dans le dossier."}</p>
        </div>
        <div className="deskActions">
          <PrintQuoteButton />
          <a className="btn light" href={draftHref}>Ouvrir le brouillon</a>
        </div>
      </section>}
      {!version && accepted && <p className="deskNote deskNoteOutline deskNoteGap">Le client a accepté la V{accepted.quote_number}. Finaliser une V{next} ne modifie ni cet accord ni la commande.</p>}
    </div>
      {version ? (
        <PrintableQuote
          paper={paper!}
          fields={quoteFields(version)}
          date={dateLabel(version.finalized_at, paper!.lang)}
          version={version.number}
        />
      ) : (
        <QuoteEditor
          key={reference}
          paper={quotePaper(
            reference,
            inquiry.snapshot,
            inquiry.language,
            contacts!.email,
            terms!.depositPercent,
            inquiry.project_details,
          )}
          fields={
            draft?.data
              ? quoteFields(draft.data)
              : {
                  detail: quoteSelection(inquiry.snapshot, inquiry.language, inquiry.project_details),
                  schedule: "",
                  tableCents: null,
                  deliveryCents: null,
                }
          }
          revision={draft?.data?.revision ?? 0}
          finalized={draft?.data?.finalized ?? false}
          deposit={
            depositSchema.safeParse(draft?.data?.deposit_terms).success
              ? depositSchema.parse(draft?.data?.deposit_terms)
              : { mode: "percent", basisPoints: terms!.depositPercent * 100 }
          }
          next={next}
          date={dateLabel(new Date(), inquiry.language)}
          versionHref={versionHref}
        />
      )}
  </>;
}
