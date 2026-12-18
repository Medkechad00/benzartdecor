"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { languageNames, languages, pageIds, paths, type Language } from "@/lib/languages";
import {
  conditionText, conditionTokens, conditionTokenNames, faqGroupNames, faqGroups, faqGroupUses,
  type FaqDocument, type OrderConditions, type PurchaseJourney,
} from "@/lib/order-content";
import nav from "@/lib/nav-copy.json";
import { saveOrderContent } from "./actions";

type LanguageControl = { lang: Language; change: (language: Language) => void };
export type Use = { label: string; href?: string; lang?: Language };
type FaqRow = FaqDocument["entries"][number];
type Translation = NonNullable<FaqRow["copy"][Language]>;
const blankTranslation: Translation = { question: "", answer: "" };

function useSave(initial: number) {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const [version, setVersion] = useState(initial);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [pending, start] = useTransition();
  function persist(input: { slot: "faq"; payload: FaqDocument } | { slot: "conditions"; payload: OrderConditions }) {
    setNotice(undefined);
    start(async () => {
      try {
        const result = await saveOrderContent({ ...input, version });
        if ("error" in result && result.error) { setNotice({ text: result.error, error: true }); return; }
        if (result.version === undefined) return;
        setVersion(result.version);
        setNotice({ text: "Réglages enregistrés." });
      } catch {
        setNotice({ text: "L’enregistrement a échoué. Rechargez la page avant de réessayer.", error: true });
      }
    });
  }
  // Controlled fields must not accept input before their onChange handlers exist.
  return { pending: pending || !ready, persist, notice, clear: () => setNotice(undefined) };
}

function Languages({ lang, change }: LanguageControl) {
  return <div className="orderLanguage" role="group" aria-label="Langue d’édition">
    {languages.map((locale) => <button key={locale} type="button"
      lang={locale} aria-pressed={locale === lang} onClick={() => change(locale)}>{languageNames[locale]}</button>)}
  </div>;
}

function Uses({ placements }: { placements: Use[] }) {
  return <ul className="orderUses">
    {placements.map(({ label, href, lang }, index) => <li key={href ?? label + index}>
      {href ? <a className="textlink" href={href} target="_blank" rel="noopener" lang={lang}>{label}{lang && <> · {lang.toUpperCase()}</>}</a> : label}
    </li>)}
  </ul>;
}

const displayName = (row: FaqRow) =>
  languages.map((lang) => row.copy[lang]?.question).find((question) => question) ?? "Question sans titre";

export function FaqEditor({ initial, version }: { initial: FaqDocument; version: number }) {
  const [document, setDocument] = useState(initial);
  const [current, setCurrent] = useState(initial.entries[0]?.id ?? "");
  const [group, setGroup] = useState<PurchaseJourney>("home");
  const [lang, setLang] = useState<Language>("fr");
  const save = useSave(version);
  const entry = document.entries.find(({ id }) => id === current);
  const translation = entry?.copy[lang] ?? blankTranslation;
  const edit = (next: FaqDocument) => { setDocument(next); save.clear(); };
  const members = document.groups[group];
  const setGroupOrder = (area: PurchaseJourney, ids: string[]) => edit({ ...document, groups: { ...document.groups, [area]: ids } });
  const setTranslation = (patch: Partial<Translation>) => edit({
    ...document, entries: document.entries.map((row) => row.id !== current ? row :
      { ...row, copy: { ...row.copy, [lang]: { ...translation, ...patch } } }),
  });
  const move = (index: number, offset: number) => {
    const order = [...members], other = index + offset;
    [order[index], order[other]] = [order[other], order[index]];
    setGroupOrder(group, order);
  };
  const text = { lang, dir: lang === "ar" ? "rtl" : "ltr" } as const;
  return <form onSubmit={(event) => { event.preventDefault(); save.persist({ slot: "faq", payload: document }); }}>
    <fieldset className="orderSettingsFields" disabled={save.pending}>
      <div className="orderSettingsGrid">
        <section className="atelierCard formstack" aria-labelledby="edit-question">
          <h2 id="edit-question">Questions et traductions</h2>
          <div className="deskActions orderQuestionPick">
            <label>Question à modifier<select value={current} onChange={(event) => setCurrent(event.target.value)}>
              {!document.entries.length && <option value="">Aucune question</option>}
              {document.entries.map((row) => <option key={row.id} value={row.id}>{displayName(row)}</option>)}
            </select></label>
            <button className="btn light" type="button" disabled={document.entries.length >= 100} onClick={() => {
              const id = "question-" + crypto.randomUUID();
              edit({ ...document, entries: [...document.entries, { id, copy: {} }] });
              setCurrent(id);
            }}>Créer une question</button>
          </div>
          {entry && <>
            <Languages lang={lang} change={setLang} />
            <label>Question<input {...text} maxLength={300} value={translation.question}
              onChange={(event) => setTranslation({ question: event.target.value })} /></label>
            <label>Réponse<textarea {...text} rows={5} maxLength={2500} value={translation.answer}
              onChange={(event) => setTranslation({ answer: event.target.value })} /></label>
            <label>Insérer une condition partagée
              <select value="" onChange={(event) => {
                const token = conditionTokens.find((key) => key === event.target.value);
                if (token) setTranslation({ answer: translation.answer.trimEnd() + (translation.answer.trim() ? " " : "") + `{{${token}}}` });
              }}>
                <option value="">Choisir une condition</option>
                {conditionTokens.map((token) => <option key={token} value={token}>{conditionTokenNames[token]}</option>)}
              </select>
            </label>
            <p className="orderSettingsNote">La question apparaît dans une langue lorsque sa question et sa réponse y sont renseignées.</p>
            <label>Page liée (facultatif)<select value={translation.link?.page ?? ""} onChange={(event) => {
              const page = pageIds.find((id) => id === event.target.value);
              setTranslation({ link: page ? { page, label: translation.link?.label ?? "" } : undefined });
            }}>
              <option value="">Aucun lien</option>
              {pageIds.map((id) => <option key={id} value={id}>{id === "abroad" ? "Commander depuis l’étranger" : nav.fr[id]} · {paths[lang][id]}</option>)}
            </select></label>
            {translation.link && <div className="orderFieldPair">
              <label>Libellé du lien<input {...text} value={translation.link.label} onChange={(event) => {
                if (translation.link) setTranslation({ link: { ...translation.link, label: event.target.value } });
              }} /></label>
              <label>Ancre facultative<input dir="ltr" value={translation.link.hash ?? ""} onChange={(event) => {
                if (translation.link) setTranslation({ link: { ...translation.link, hash: event.target.value || undefined } });
              }} /></label>
            </div>}
            <fieldset className="orderSettingsPlacements">
              <legend>Utilisé sur</legend>
              {faqGroups.map((area) => <label key={area} className="check">
                <input type="checkbox" checked={document.groups[area].includes(entry.id)} onChange={(event) => {
                  const list = document.groups[area];
                  setGroupOrder(area, event.target.checked ? [...list, entry.id] : list.filter((id) => id !== entry.id));
                }} /> {faqGroupUses[area]}
              </label>)}
            </fieldset>
          </>}
        </section>
        <section className="atelierCard formstack" aria-labelledby="order-faq">
          <h2 id="order-faq">Ordre dans les groupes</h2>
          <label>Groupe à classer<select value={group} onChange={(event) => {
            const next = faqGroups.find((area) => area === event.target.value);
            if (next) setGroup(next);
          }}>
            {faqGroups.map((area) => <option key={area} value={area}>{faqGroupNames[area]}</option>)}
          </select></label>
          {!members.length && <p>Aucune question dans ce groupe.</p>}
          <ol className="orderFaqRanks" aria-label={`Ordre · ${faqGroupNames[group]}`}>
            {members.map((id, index) => {
              const row = document.entries.find((item) => item.id === id)!;
              const name = displayName(row);
              return <li key={id}>
                <button type="button" className="textlink" onClick={() => setCurrent(id)}>{name}</button>
                <div>
                  <button type="button" aria-label={`Monter ${name}`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
                  <button type="button" aria-label={`Descendre ${name}`} disabled={index === members.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
                </div>
              </li>;
            })}
          </ol>
        </section>
      </div>
      <button className="btn yellow">Enregistrer la FAQ</button>
    </fieldset>
    {save.notice && <p className={save.notice.error ? "deskProblem orderNotice" : "deskDone orderNotice"} role={save.notice.error ? "alert" : "status"}>{save.notice.text}</p>}
  </form>;
}

export function ConditionsEditor({ initial, version, usage }: {
  initial: OrderConditions; version: number; usage: Record<(typeof conditionTokens)[number], Use[]>;
}) {
  const [conditions, setConditions] = useState(initial);
  const [lang, setLang] = useState<Language>("fr");
  const save = useSave(version);
  const edit = (next: Partial<OrderConditions>) => { setConditions({ ...conditions, ...next }); save.clear(); };
  const text = { lang, dir: lang === "ar" ? "rtl" : "ltr" } as const;
  const numberInput = (key: "weeksMin" | "weeksMax" | "depositPercent", label: string, max: number) =>
    <label>{label}<input type="number" required min={1} max={max} value={conditions[key] || ""}
      onChange={(event) => edit({ [key]: Number(event.target.value) })} /></label>;
  const localizedField = (key: "timingStart" | "estimateLabel" | "quoteFees", label: string) =>
    <label>{label}<textarea {...text} rows={key === "quoteFees" ? 3 : 2} required maxLength={key === "estimateLabel" ? 120 : 500} value={conditions[key][lang]}
      onChange={(event) => edit({ [key]: { ...conditions[key], [lang]: event.target.value } })} /></label>;
  return <form onSubmit={(event) => { event.preventDefault(); save.persist({ slot: "conditions", payload: conditions }); }}>
    <fieldset className="orderSettingsFields" disabled={save.pending}>
      <Languages lang={lang} change={setLang} />
      <section className="atelierCard formstack orderFact" aria-labelledby="delivery-terms">
        <div className="formstack">
          <h2 id="delivery-terms">Délai annoncé au Maroc</h2>
          <p>Délai habituel jusqu’à la réception de la table. La durée du transport seul et les délais internationaux se précisent au devis.</p>
          <div className="orderFieldPair">{numberInput("weeksMin", "Minimum (semaines)", 104)}{numberInput("weeksMax", "Maximum (semaines)", 104)}</div>
          {localizedField("timingStart", "Point de départ")}
          <p className="orderFactPreview" {...text}>{conditionText("{{moroccoTiming}}", lang, conditions)}</p>
        </div>
        <aside><h3>Utilisé sur</h3><Uses placements={usage.moroccoTiming} /></aside>
      </section>
      <section className="atelierCard formstack orderFact" aria-labelledby="deposit-terms">
        <div className="formstack">
          <h2 id="deposit-terms">Acompte</h2>
          {numberInput("depositPercent", "Taux d’acompte (%)", 99)}
          <p>Calcul actuel sur le total du devis, livraison comprise. Le solde est calculé à partir du même taux.</p>
          <p className="orderSettingsNote">Le taux s’applique à la prochaine finalisation. Les versions déjà finalisées gardent leur taux.</p>
        </div>
        <aside><h3>Utilisé sur</h3><Uses placements={[...usage.depositRate, ...usage.balanceRate.filter((item) => !usage.depositRate.some((entry) => entry.label === item.label))]} /></aside>
      </section>
      <section className="atelierCard formstack orderFact" aria-labelledby="delivery-fees">
        <div className="formstack">
          <h2 id="delivery-fees">Frais de livraison</h2>
          <p>L’estimation concerne le prix de la table. Le devis présente la livraison séparément.</p>
          {localizedField("estimateLabel", "Mention affichée avec l’estimation")}
          {localizedField("quoteFees", "Présentation des frais dans le devis")}
        </div>
        <aside><h3>Utilisé sur</h3>
          <p>Mention avec l’estimation</p><Uses placements={usage.estimateLabel} />
          <p>Présentation des frais</p><Uses placements={usage.quoteFees} />
        </aside>
      </section>
      <button className="btn yellow">Enregistrer les conditions</button>
    </fieldset>
    {save.notice && <p className={save.notice.error ? "deskProblem orderNotice" : "deskDone orderNotice"} role={save.notice.error ? "alert" : "status"}>{save.notice.text}</p>}
  </form>;
}
