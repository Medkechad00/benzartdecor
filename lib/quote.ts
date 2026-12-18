import { z } from "zod";
import { languages } from "./languages";
import { percent } from "./order-content";

const copy = {
  fr: [
    "Devis de démonstration",
    "Devis",
    "Référence",
    "Vendeur",
    "Table sur mesure",
    "Livraison",
    "Total",
    "Acompte",
    "Solde avant livraison",
    "À renseigner",
    "Destination et délai à convenir avant validation du devis.",
    "Auto-entrepreneur",
  ],
  en: [
    "Demonstration quote",
    "Quotation",
    "Reference",
    "Seller",
    "Custom table",
    "Delivery",
    "Total",
    "Deposit",
    "Balance before delivery",
    "To be completed",
    "Agree the destination and delivery time before accepting the quote.",
    "Sole trader",
  ],
  ar: [
    "عرض سعر تجريبي",
    "عرض السعر",
    "المرجع",
    "البائع",
    "طاولة حسب الطلب",
    "التوصيل",
    "المجموع",
    "عربون",
    "الرصيد قبل التسليم",
    "يُستكمل لاحقاً",
    "نتفق على الوجهة والمهلة قبل تأكيد عرض السعر.",
    "مقاول ذاتي",
  ],
};

export const quoteFieldsSchema = z.object({
  detail: z.string().trim().max(480),
  schedule: z.string().trim().max(240),
  tableCents: z.number().int().min(1).max(1000000000).nullable(),
  deliveryCents: z.number().int().min(0).max(100000000).nullable(),
});
export type QuoteFields = z.infer<typeof quoteFieldsSchema>;

export const depositSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("percent"),
    basisPoints: z.number().int().min(0).max(10000),
  }),
  z.object({
    mode: z.literal("fixed"),
    amountCents: z.number().int().min(0).max(1100000000),
  }),
]);
export type DepositTerms = z.infer<typeof depositSchema>;
export function quoteAmounts(
  { tableCents, deliveryCents }: QuoteFields,
  depositBasisPoints: number,
  terms?: DepositTerms,
) {
  const total =
    tableCents !== null && deliveryCents !== null
      ? tableCents + deliveryCents
      : null;
  const deposit =
    total === null
      ? null
      : terms?.mode === "fixed"
        ? terms.amountCents
        : Math.round(
            (total * (terms?.basisPoints ?? depositBasisPoints)) / 10000,
          );
  return {
    total,
    deposit,
    balance: total === null || deposit === null ? null : total - deposit,
  };
}

export const quotePaperSchema = z.object({
  lang: z.enum(languages),
  reference: z.string(),
  model: z.string(),
  recordedEstimate: z.string().nullable(),
  estimateLabel: z.string(),
  seller: z.string(),
  address: z.string(),
  email: z.string(),
  demo: z.boolean(),
  labels: z.array(z.string()).length(12),
  depositBasisPoints: z.number().int().min(0).max(10000),
  depositTerms: depositSchema.optional(),
  frozenAmounts: z
    .object({
      total: z.number().int(),
      deposit: z.number().int(),
      balance: z.number().int(),
    })
    .optional(),
  configuration: z.string().optional(),
});
export type QuotePaper = z.infer<typeof quotePaperSchema>;
const dateFormatters = new Map<QuotePaper["lang"], Intl.DateTimeFormat>();
export function quoteDate(
  value: string | Date,
  lang: QuotePaper["lang"] = "fr",
) {
  let formatter = dateFormatters.get(lang);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(lang, {
      dateStyle: "long",
      timeZone: "Africa/Casablanca",
    });
    dateFormatters.set(lang, formatter);
  }
  return formatter.format(new Date(value));
}

export function quoteTerms(lang: QuotePaper["lang"], depositPercent: number) {
  const label = percent(depositPercent, lang);
  const labels = [...copy[lang]];
  labels[7] = {
    fr: `Acompte de ${label}`,
    en: `${label} deposit`,
    ar: `عربون بنسبة ${label}`,
  }[lang];
  return {
    estimateLabel: {
      fr: "Estimation enregistrée",
      en: "Recorded estimate",
      ar: "التقدير المسجّل",
    }[lang],
    seller: "Mehdi Elmoudden · " + copy[lang][11],
    address: "Benzart Decor · Route de l’Ourika, km 10, Marrakech",
    labels,
    depositBasisPoints: depositPercent * 100,
  };
}
