"use client";
import { useId, useState } from "react";
import { PublicLink } from "./PublicLink";
import { SplitLabel } from "./component-review/Preview";
import { whatsappQuoteUrl, whatsappRequestCopy } from "@/lib/whatsapp-quote.mjs";
import type { Language } from "@/lib/languages";
import { track } from "@/lib/web";

export function WhatsAppQuotePilot({ phone, message, lang, modelUrl, valid, ready, model, category }: {
  phone: string | null; message: string; lang: Language; modelUrl: string;
  valid: boolean; ready: boolean; model: string; category: string;
}) {
  const id = useId(), t = whatsappRequestCopy[lang];
  // Destination text stays in memory. It does not infer a price/delivery scope,
  // persist personal data, submit an inquiry or mark a message as received.
  const [city, setCity] = useState(""), [country, setCountry] = useState("");
  const href = valid ? whatsappQuoteUrl({ phone, message, lang, modelUrl, city, country }) : null;
  return <section className="productRequest formstack" data-whatsapp-pilot="true" aria-labelledby={id}>
    <h2 id={id}><span className="sectionHighlight">{t.title}</span></h2>
    <label>{t.city}<input name="wa-city" autoComplete="address-level2" dir="auto" maxLength={80} disabled={!ready} value={city} onChange={e => setCity(e.target.value)} /></label>
    <label>{t.country}<input name="wa-country" autoComplete="country-name" dir="auto" maxLength={80} disabled={!ready} value={country} onChange={e => setCountry(e.target.value)} /></label>
    <p id={id + "-note"}>{t.note}</p>
    {href ? <PublicLink className="reviewAction productRequestAction" href={href} target="_blank" rel="noopener noreferrer" aria-describedby={id + "-note"}
      onClick={() => track("whatsapp_click", category, model, lang)}><SplitLabel lang={lang}>{t.action}</SplitLabel></PublicLink>
      : <span className="reviewAction" aria-disabled="true"><SplitLabel lang={lang}>{t.action}</SplitLabel></span>}
    {(!phone || (valid && !href)) && <p role="status">{t.missing}</p>}
    <p className="muted">{t.recipe}</p>
  </section>;
}
