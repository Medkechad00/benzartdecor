import type { Language } from "./languages";
type Copy = { title: string; city: string; country: string; action: string; note: string; recipe: string; missing: string; cityLabel: string; countryLabel: string; linkLabel: string; after: string };
export const whatsappRequestCopy: Record<Language, Copy>;
export function whatsappPilotEnabled(env: Record<string, unknown>): boolean;
export const autonomousCopy: Record<Language, { action: string; brief: string; message: string; link: string; complete: string; autonomous: string; noPrice: string }>;
export function recipeFullJourney(enabled: boolean, search: string): boolean;
export function whatsappQuoteUrl(input: { phone: string | null; message: string; lang: Language; city?: string; country?: string; modelUrl?: string; pageLabel?: string }): string | null;
