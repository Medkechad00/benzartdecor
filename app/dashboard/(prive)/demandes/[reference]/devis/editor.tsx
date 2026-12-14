"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PrintableQuote } from "@/components/PrintableQuote";
import type { QuoteFields, QuotePaper } from "@/lib/quote";
import { saveQuote } from "./actions";

const amountText = (cents: number | null) => cents === null ? "" : String(cents / 100);
const amountCents = (value: string) => value === "" ? null : Math.round(Number(value) * 100);
const toForm = (fields: QuoteFields) => ({
  ...fields, table: amountText(fields.tableCents), delivery: amountText(fields.deliveryCents),
});

export function QuoteEditor({ paper, fields, revision, finalized, next, date, versionHref }: {
  paper: QuotePaper; fields: QuoteFields; revision: number; finalized: boolean;
  next: number; date: string; versionHref: string;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState(() => toForm(fields));
  const [saved, setSaved] = useState({ form, revision, finalized });
  const [problem, setProblem] = useState<{ error: string; conflict?: boolean }>();
  const [pending, start] = useTransition();
  useEffect(() => { setReady(true); }, []);
  const dirty = form.detail !== saved.form.detail || form.schedule !== saved.form.schedule ||
    form.table !== saved.form.table || form.delivery !== saved.form.delivery;
  const totals = { detail: form.detail, schedule: form.schedule, tableCents: amountCents(form.table), deliveryCents: amountCents(form.delivery) };
  const complete = totals.tableCents !== null && totals.deliveryCents !== null && form.detail.trim() && form.schedule.trim();

  function persist(finalize: boolean) {
    setProblem(undefined);
    start(async () => {
      try {
        const result = await saveQuote({ reference: paper.reference, expected: saved.revision, fields: totals, finalize, depositBasisPoints: paper.depositBasisPoints });
        if ("error" in result && result.error) { setProblem(result); return; }
        if (!("revision" in result) || result.revision === undefined) return;
        if (finalize && result.number) {
          router.push(versionHref + result.number);
          setSaved({ form, revision: result.revision, finalized: true });
        } else {
          const normalized = toForm({ ...totals, detail: totals.detail.trim(), schedule: totals.schedule.trim() });
          setForm(normalized);
          setSaved({ form: normalized, revision: result.revision, finalized: false });
        }
      } catch {
        setProblem({ error: "Le devis n’a pas été enregistré. Réessayez." });
      }
    });
  }

  return <>
    <div className="quoteControls">
      <form onSubmit={(event) => {
        event.preventDefault();
        persist((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "finaliser");
      }}>
        <fieldset className="formstack deskQuoteFields" disabled={!ready || pending}>
          <label>Désignation et précisions
            <textarea rows={3} maxLength={480} value={form.detail}
              onChange={(event) => setForm({ ...form, detail: event.target.value })} />
          </label>
          <div className="measureGrid">
            <label>Prix convenu de la table (MAD)
              <input type="number" min="0.01" max="10000000" step="0.01" inputMode="decimal" value={form.table}
                onChange={(event) => setForm({ ...form, table: event.target.value })} />
            </label>
            <label>Frais de livraison (MAD)
              <input type="number" min="0" max="1000000" step="0.01" inputMode="decimal" value={form.delivery}
                onChange={(event) => setForm({ ...form, delivery: event.target.value })} />
              <small>Laissez vide si le montant reste à définir. Saisissez 0 si la livraison est offerte.</small>
            </label>
          </div>
          <label>Destination et délai convenus
            <input maxLength={240} value={form.schedule} onChange={(event) => setForm({ ...form, schedule: event.target.value })} />
          </label>
          <p role="status" className="quoteSaveStatus">
            {pending ? "Enregistrement…" : dirty ? "Modifications non enregistrées" : saved.revision ? "Enregistré" : "Aucun brouillon enregistré"}
          </p>
          {problem && <p role="alert">{problem.error}</p>}
          <div className="deskActions">
            <button className="btn dark" disabled={!dirty || problem?.conflict}>Enregistrer le brouillon</button>
            <button className="btn yellow" value="finaliser" disabled={!complete || (saved.finalized && !dirty) || problem?.conflict}>Finaliser V{next}</button>
          </div>
        </fieldset>
      </form>
    </div>
    <PrintableQuote paper={paper} fields={totals} date={date} />
  </>;
}

export function PrintQuoteButton() {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <button type="button" className="btn yellow" disabled={!ready} onClick={() => window.print()}>Imprimer ou enregistrer en PDF</button>;
}
