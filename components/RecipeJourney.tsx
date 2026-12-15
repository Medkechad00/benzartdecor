"use client";
import { useEffect, useState, type ReactNode } from "react";
import { autonomousCopy, recipeFullJourney } from "@/lib/whatsapp-quote.mjs";
import type { Language } from "@/lib/languages";
import { WhatsAppQuotePilot } from "./WhatsAppQuotePilot";

export function useRecipeFullJourney(enabled: boolean) {
  const [full, setFull] = useState(false);
  useEffect(() => { setFull(recipeFullJourney(enabled, location.search)); }, [enabled]);
  return full;
}
export function RecipeJourneyLink({ full, lang }: { full: boolean; lang: Language }) {
  return <p className="muted"><a data-recipe-journey href={full ? "?" : "?parcours=complet"}>
    {autonomousCopy[lang][full ? "autonomous" : "complete"]}</a></p>;
}
export function RecipeProjectRequest({ enabled, phone, lang, pageUrl, children }: {
  enabled: boolean; phone: string | null; lang: Language; pageUrl: string; children: ReactNode;
}) {
  const full = useRecipeFullJourney(enabled);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <>{enabled && !full ? <WhatsAppQuotePilot phone={phone} lang={lang}
    message={autonomousCopy[lang].message} modelUrl={pageUrl} valid ready={ready}
    model="custom-project" category="inspiration" general /> : children}
    {enabled && <RecipeJourneyLink full={full} lang={lang} />}</>;
}
