"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PrintableQuote } from "@/components/PrintableQuote";
import {
  quoteAmounts,
  quoteTerms,
  type DepositTerms,
  type QuoteFields,
  type QuotePaper,
} from "@/lib/quote";
import { mad } from "@/lib/desk-format";
import { Problem, type Failure } from "@/components/dashboard/Problem";
import { Printer } from "lucide-react";
import { saveQuote } from "./actions";

const amountText = (cents: number | null) =>
  cents === null ? "" : String(cents / 100);
const amountCents = (value: string) =>
  value === "" ? null : Math.round(Number(value) * 100);
const toForm = (fields: QuoteFields) => ({
  ...fields,
  table: amountText(fields.tableCents),
  delivery: amountText(fields.deliveryCents),
});

export function QuoteEditor({
  paper,
  fields,
  revision,
  finalized,
  next,
  date,
  versionHref,
  deposit: initialDeposit,
}: {
  paper: QuotePaper;
  fields: QuoteFields;
  revision: number;
  finalized: boolean;
  next: number;
  date: string;
  versionHref: string;
  deposit: DepositTerms;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState(() => ({
    ...toForm(fields),
    depositMode: initialDeposit.mode,
    depositValue: String(
      initialDeposit.mode === "percent"
        ? initialDeposit.basisPoints / 100
        : initialDeposit.amountCents / 100,
    ),
  }));
  const [saved, setSaved] = useState({ form, revision, finalized });
  const [problem, setProblem] = useState<Failure & { conflict?: boolean }>();
  const [pending, start] = useTransition();
  useEffect(() => {
    setReady(true);
  }, []);
  const dirty =
    form.detail !== saved.form.detail ||
    form.schedule !== saved.form.schedule ||
    form.table !== saved.form.table ||
    form.delivery !== saved.form.delivery ||
    form.depositMode !== saved.form.depositMode ||
    form.depositValue !== saved.form.depositValue;
  const depositTerms: DepositTerms =
    form.depositMode === "percent"
      ? {
          mode: "percent",
          basisPoints: Math.round(Number(form.depositValue) * 100),
        }
      : { mode: "fixed", amountCents: amountCents(form.depositValue) ?? 0 };
  const totals = {
    detail: form.detail,
    schedule: form.schedule,
    tableCents: amountCents(form.table),
    deliveryCents: amountCents(form.delivery),
  };
  const complete =
    totals.tableCents !== null &&
    totals.deliveryCents !== null &&
    form.detail.trim() &&
    form.schedule.trim();
  const { total, deposit, balance } = quoteAmounts(
    totals,
    paper.depositBasisPoints,
    depositTerms,
  );
  const previewPaper = {
    ...paper,
    ...quoteTerms(
      paper.lang,
      depositTerms.mode === "percent" ? depositTerms.basisPoints / 100 : 0,
    ),
    depositTerms,
  };
  if (depositTerms.mode === "fixed")
    previewPaper.labels[7] = {
      fr: "Acompte fixe",
      en: "Fixed deposit",
      ar: "عربون بمبلغ ثابت",
    }[paper.lang];
  const money = (cents: number | null) => cents === null || Number.isNaN(cents) ? "À renseigner" : mad(cents);
  const missing = [
    !form.detail.trim() && "la désignation",
    totals.tableCents === null && "le prix de la table",
    totals.deliveryCents === null && "les frais de livraison",
    !form.schedule.trim() && "la destination et le délai",
  ].filter(Boolean);

  function persist(finalize: boolean) {
    setProblem(undefined);
    start(async () => {
      try {
        const result = await saveQuote({
          reference: paper.reference,
          expected: saved.revision,
          fields: totals,
          finalize,
          deposit: depositTerms,
        });
        if ("error" in result && result.error) {
          setProblem({ message: result.error, conflict: "conflict" in result && !!result.conflict, status: "conflict" in result && result.conflict ? 409 : undefined });
          return;
        }
        if (!("revision" in result) || result.revision === undefined) return;
        if (finalize && result.number) {
          router.push(versionHref + result.number);
          setSaved({ form, revision: result.revision, finalized: true });
        } else {
          const normalized = {
            ...toForm({
              ...totals,
              detail: totals.detail.trim(),
              schedule: totals.schedule.trim(),
            }),
            depositMode: form.depositMode,
            depositValue: form.depositValue,
          };
          setForm(normalized);
          setSaved({
            form: normalized,
            revision: result.revision,
            finalized: false,
          });
        }
      } catch {
        setProblem({ message: "Connexion interrompue : le devis n’a pas été enregistré. Votre saisie est conservée, réessayez." });
      }
    });
  }

  return (
    <>
      <div className="deskQuoteEdit">
        <div className="quoteControls">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              persist(
                (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) === "finaliser",
              );
            }}
          >
            <fieldset
              className="formstack deskQuoteFields"
              disabled={!ready || pending}
            >
              <label>
                Désignation et précisions
                <textarea
                  rows={3}
                  dir="auto"
                  maxLength={480}
                  value={form.detail}
                  onChange={(event) =>
                    setForm({ ...form, detail: event.target.value })
                  }
                />
              </label>
              <div className="atelierFields">
                <label>
                  Prix convenu de la table (MAD)
                  <input
                    type="number"
                    min="0.01"
                    max="10000000"
                    step="0.01"
                    inputMode="decimal"
                    value={form.table}
                    onChange={(event) =>
                      setForm({ ...form, table: event.target.value })
                    }
                  />
                </label>
                <label>
                  Frais de livraison (MAD)
                  <input
                    type="number"
                    min="0"
                    max="1000000"
                    step="0.01"
                    inputMode="decimal"
                    value={form.delivery}
                    onChange={(event) =>
                      setForm({ ...form, delivery: event.target.value })
                    }
                  />
                  <small>
                    Laissez vide si le montant reste à définir. Saisissez 0 si
                    la livraison est offerte.
                  </small>
                </label>
              </div>
              <label>
                Destination et délai convenus
                <input
                  maxLength={240}
                  dir="auto"
                  value={form.schedule}
                  onChange={(event) =>
                    setForm({ ...form, schedule: event.target.value })
                  }
                />
              </label>
              <div className="atelierFields">
                <label>
                  Mode d’acompte
                  <select
                    value={form.depositMode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        depositMode: e.target.value as DepositTerms["mode"],
                      })
                    }
                  >
                    <option value="percent">Pourcentage</option>
                    <option value="fixed">Montant fixe</option>
                  </select>
                </label>
                <label>
                  {form.depositMode === "percent"
                    ? "Acompte (%)"
                    : "Acompte fixe (MAD)"}
                  <input
                    type="number"
                    min="0"
                    max={form.depositMode === "percent" ? "100" : "11000000"}
                    step="0.01"
                    required
                    value={form.depositValue}
                    onChange={(e) =>
                      setForm({ ...form, depositValue: e.target.value })
                    }
                  />
                </label>
              </div>
              <Problem value={problem} onReload={() => location.reload()} />
              {!problem && missing.length > 0 && <p className="atelierHint">Pour finaliser, il manque {missing.join(", ")}.</p>}
              {!problem && !missing.length && balance !== null && balance < 0 && <p className="atelierHint deskLate">L’acompte dépasse le total : corrigez-le pour finaliser.</p>}
              <div className="deskFormFoot">
              <p role="status" className="quoteSaveStatus" data-dirty={dirty && !pending}>
                {pending
                  ? "Enregistrement…"
                  : dirty
                    ? "Modifications non enregistrées"
                    : saved.revision
                      ? "Enregistré"
                      : "Aucun brouillon enregistré"}
              </p>
              <div className="deskActions">
                <button
                  className="btn light"
                  disabled={!dirty || problem?.conflict}
                >
                  Enregistrer le brouillon
                </button>
                <button
                  className="btn yellow"
                  value="finaliser"
                  disabled={
                    !complete ||
                    balance === null ||
                    balance < 0 ||
                    (saved.finalized && !dirty) ||
                    problem?.conflict
                  }
                >
                  Finaliser V{next}
                </button>
              </div>
              </div>
            </fieldset>
          </form>
        </div>
        <section
          className="atelierCard deskQuoteSummary"
          aria-labelledby="devis-montants"
        >
          <h2 id="devis-montants">Récapitulatif</h2>
          <dl className="atelierFacts deskGap" aria-live="polite">
            <div>
              <dt>Table</dt>
              <dd>{money(totals.tableCents)}</dd>
            </div>
            <div>
              <dt>Livraison</dt>
              <dd>{money(totals.deliveryCents)}</dd>
            </div>
            <div className="deskQuoteTotal">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
            <div>
              <dt>
                {depositTerms.mode === "percent"
                  ? `Acompte (${depositTerms.basisPoints / 100} %)`
                  : "Acompte fixe"}
              </dt>
              <dd>{money(deposit)}</dd>
            </div>
            <div>
              <dt>Solde</dt>
              <dd>{money(balance)}</dd>
            </div>
          </dl>
        </section>
      </div>
      <details className="deskQuotePreview" open>
        <summary>Aperçu du document</summary>
        <PrintableQuote paper={previewPaper} fields={totals} date={date} />
      </details>
    </>
  );
}

export function PrintQuoteButton() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  return (
    <button
      type="button"
      className="btn yellow"
      disabled={!ready}
      onClick={() => window.print()}
    >
      <Printer size={17} aria-hidden="true" /> Imprimer ou enregistrer en PDF
    </button>
  );
}
