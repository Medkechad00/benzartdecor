import "server-only";
import type { InquirySnapshot } from "./database";
import { live } from "./db";
import type { Language } from "./languages";
import labels from "./nav-copy.json";
import { quoteTerms, type QuotePaper } from "./quote";
import { finishName, measurements, namedRoundMeasurements, priceText, words } from "./words";
import { offerCopy, startingOfferText } from "./starting-offer";

export function quotePaper(reference: string, snapshot: InquirySnapshot, lang: Language, email: string, depositPercent: number): QuotePaper {
  return {
    ...quoteTerms(lang, depositPercent), reference, lang, email,
    model: snapshot.model || labels[lang].project,
    recordedEstimate: snapshot.model ? (snapshot.baseMaterial ? startingOfferText(lang, snapshot.startingPriceCents, snapshot.deliveryDestination)
      : priceText(snapshot.price, lang) + " · " + (snapshot.deliveryLabel ?? words[lang].excluded)) : null,
    demo: !live || Boolean(snapshot.price?.demo),
  };
}

export function quoteSelection(snapshot: InquirySnapshot, lang: Language) {
  if (!snapshot.model) return snapshot.dimensions || labels[lang].project;
  return [
    snapshot.labels?.wood ?? (lang === "fr" ? snapshot.wood : words[lang].walnut),
    snapshot.labels?.finish ?? finishName(snapshot.finish, lang),
    Object.keys(snapshot.dims).length ? (snapshot.shape === "ronde" && snapshot.deliveryDestination
      ? namedRoundMeasurements(snapshot.dims, lang) : measurements(snapshot.dims, lang)) : null,
    snapshot.baseMaterial ? `${offerCopy[lang].base} : ${offerCopy[lang][snapshot.baseMaterial]}` : null,
    snapshot.deliveryDestination ? `${offerCopy[lang].destination} : ${offerCopy[lang][snapshot.deliveryDestination]}` : null,
    snapshot.duoName ? { fr: "Avec ", en: "With ", ar: "مع " }[lang] + snapshot.duoName : null,
  ].filter(Boolean).join(" · ");
}
