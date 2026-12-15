import { z } from "zod";
import { languages, pageIds, type Language } from "./languages";

export const faqGroups = ["home", "model", "order", "workshop", "delivery"] as const;
export type PurchaseJourney = (typeof faqGroups)[number];
export const faqGroupNames: Record<PurchaseJourney, string> = {
  home: "Accueil", model: "Modèle", order: "Commande", workshop: "Atelier", delivery: "Livraison",
};
export const faqGroupUses: Record<PurchaseJourney, string> = {
  home: "Accueil · FAQ",
  model: "Fiches des tables · À propos de votre table",
  order: "Fiches des tables · configurateur et page Projet sur mesure",
  workshop: "Atelier · Venir à l’atelier",
  delivery: "Livraison · Préparer la réception",
};
const titles: Record<Exclude<PurchaseJourney, "home">, Record<Language, string>> = {
  model: { fr: "À propos de votre table", en: "About your table", ar: "عن طاولتك" },
  order: { fr: "De l’estimation à la commande", en: "From estimate to order", ar: "من السعر التقديري إلى الطلب" },
  workshop: { fr: "Venir à l’atelier", en: "Visiting the workshop", ar: "زيارة الورشة" },
  delivery: { fr: "Préparer la réception de votre table", en: "Preparing to receive your table", ar: "التحضير لاستلام طاولتك" },
};
export const faqTitle = (journey: Exclude<PurchaseJourney, "home">, lang: Language) => titles[journey][lang];
export const historicFaqAnchors: Record<PurchaseJourney, string[]> = {
  home: ["grain", "confirmation", "delivery-timing"], model: ["grain", "custom-size"],
  order: ["delivery-price", "confirmation"], workshop: ["visit"], delivery: ["delivery-access", "from-abroad"],
};
const locales = z.enum(languages);
const anchor = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(70);
const translation = z.object({
  question: z.string().trim().max(300),
  answer: z.string().trim().max(2500),
  link: z.object({ page: z.enum(pageIds), hash: anchor.optional(), label: z.string().trim().min(1).max(180) }).optional(),
});
const membership = z.array(anchor).max(100);
export const faqSchema = z.object({
  entries: z.array(z.object({ id: anchor, copy: z.partialRecord(locales, translation) })).max(100),
  groups: z.record(z.enum(faqGroups), membership),
}).refine(({ entries, groups }) => {
  const ids = new Set(entries.map(({ id }) => id));
  return ids.size === entries.length && Object.values(groups).every((list) =>
    list.length === new Set(list).size && list.every((id) => ids.has(id)));
}, "Vérifiez les questions et leur ordre dans les groupes.");

export type FaqDocument = z.infer<typeof faqSchema>;
export type FaqEntry = z.infer<typeof translation> & { id: string };
const localeText = z.record(locales, z.string().trim().min(1).max(500));
export const conditionsSchema = z.object({
  weeksMin: z.number().int().min(1).max(104),
  weeksMax: z.number().int().min(1).max(104),
  timingStart: localeText,
  depositPercent: z.number().int().min(1).max(99),
  estimateLabel: z.record(locales, z.string().trim().min(1).max(120)),
  quoteFees: localeText,
}).refine(({ weeksMin, weeksMax }) => weeksMin <= weeksMax, "La durée maximale doit être au moins égale à la durée minimale.");
export type OrderConditions = z.infer<typeof conditionsSchema>;

export const conditionTokens = ["moroccoTiming", "depositRate", "balanceRate", "estimateLabel", "quoteFees"] as const;
export const conditionTokenNames: Record<(typeof conditionTokens)[number], string> = {
  moroccoTiming: "Délai au Maroc et point de départ",
  depositRate: "Taux d’acompte",
  balanceRate: "Part du solde",
  estimateLabel: "Mention par défaut sur les frais de livraison",
  quoteFees: "Présentation des frais dans le devis",
};
export function percent(value: number, lang: Language) {
  return lang === "ar" ? value + "٪" : value + (lang === "fr" ? " %" : "%");
}
const timingNumbers = new Map<Language, Intl.NumberFormat>();
function timingNumber(lang: Language) {
  let formatter = timingNumbers.get(lang);
  if (!formatter) {
    formatter = new Intl.NumberFormat(lang, { numberingSystem: lang === "ar" ? "arab" : "latn" });
    timingNumbers.set(lang, formatter);
  }
  return formatter;
}
export function conditionText(text: string, lang: Language, terms: OrderConditions) {
  return text.replace(/\{\{(moroccoTiming|depositRate|balanceRate|estimateLabel|quoteFees)\}\}/g, (_, token: (typeof conditionTokens)[number]) => {
    if (token === "depositRate") return percent(terms.depositPercent, lang);
    if (token === "balanceRate") return percent(100 - terms.depositPercent, lang);
    if (token === "estimateLabel") {
      const exception = {
        fr: "sauf indication contraire sur la fiche",
        en: "unless the model page says otherwise",
        ar: "ما لم يُذكر خلاف ذلك في صفحة الموديل",
      }[lang];
      return `${terms.estimateLabel[lang]} ${exception}`;
    }
    if (token === "quoteFees") return terms.quoteFees[lang];
    const number = timingNumber(lang);
    const min = number.format(terms.weeksMin), max = number.format(terms.weeksMax);
    const start = terms.timingStart[lang];
    const same = terms.weeksMin === terms.weeksMax;
    if (same) {
      return {
        fr: `Au Maroc, comptez habituellement ${min} semaine${terms.weeksMin === 1 ? "" : "s"} entre ${start} et la livraison de la table à votre domicile.`,
        en: `In Morocco, it usually takes ${min} week${terms.weeksMin === 1 ? "" : "s"} from ${start} to delivery at your home.`,
        ar: `داخل المغرب، تستغرق المدة المعتادة بالأسابيع ${min} من ${start} حتى توصيل الطاولة إلى منزلك.`,
      }[lang];
    }
    return {
      fr: `Au Maroc, comptez habituellement ${min} à ${max} semaines entre ${start} et la livraison de la table à votre domicile.`,
      en: `In Morocco, it usually takes ${min} to ${max} weeks from ${start} to delivery at your home.`,
      ar: `داخل المغرب، تستغرق المدة عادةً ${min} إلى ${max} أسابيع من ${start} حتى توصيل الطاولة إلى منزلك.`,
    }[lang];
  });
}

export function faqEntries(document: FaqDocument, group: PurchaseJourney, lang: Language, terms: OrderConditions): FaqEntry[] {
  return document.groups[group].flatMap((id) => {
    const entry = document.entries.find((item) => item.id === id)?.copy[lang];
    return entry?.question && entry.answer ? [{ ...entry, id, answer: conditionText(entry.answer, lang, terms) }] : [];
  });
}
