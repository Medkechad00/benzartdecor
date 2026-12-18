import "server-only";
import type { InquirySnapshot } from "./database";
import { live } from "./db";
import type { Language } from "./languages";
import labels from "./nav-copy.json";
import { quoteTerms, type QuotePaper } from "./quote";
import {
  finishName,
  measurements,
  namedRoundMeasurements,
  priceText,
  words,
} from "./words";
import { offerCopy, startingOfferText } from "./starting-offer";

function projectFields(project: unknown) {
  if (!project || typeof project !== "object" || Array.isArray(project))
    return null;
  const record = project as Record<string, unknown>;
  return Object.fromEntries(
    ["project_label", "dimensions", "finish", "base", "country", "city"].map(
      (k) => [k, typeof record[k] === "string" ? (record[k] as string) : ""],
    ),
  );
}
export function quotePaper(
  reference: string,
  snapshot: InquirySnapshot,
  lang: Language,
  email: string,
  depositPercent: number,
  project?: unknown,
): QuotePaper {
  const fields = projectFields(project);
  return {
    ...quoteTerms(lang, depositPercent),
    reference,
    lang,
    email,
    model: fields?.project_label || snapshot.model || labels[lang].project,
    ...(fields
      ? {
          configuration: [
            fields.dimensions,
            fields.finish,
            fields.base,
            fields.country,
            fields.city,
          ]
            .filter(Boolean)
            .join(" · "),
        }
      : {}),
    recordedEstimate: snapshot.model
      ? snapshot.baseMaterial
        ? startingOfferText(
            lang,
            snapshot.startingPriceCents,
            snapshot.deliveryDestination,
          )
        : priceText(snapshot.price, lang) +
          " · " +
          (snapshot.deliveryLabel ?? words[lang].excluded)
      : null,
    demo: !live || Boolean(snapshot.price?.demo),
  };
}

export function quoteSelection(
  snapshot: InquirySnapshot,
  lang: Language,
  project?: unknown,
) {
  const fields = projectFields(project);
  if (fields) return Object.values(fields).filter(Boolean).join(" · ");
  if (!snapshot.model) return snapshot.dimensions || labels[lang].project;
  return [
    snapshot.labels?.wood ??
      (lang === "fr" ? snapshot.wood : words[lang].walnut),
    snapshot.labels?.finish ?? finishName(snapshot.finish, lang),
    Object.keys(snapshot.dims).length
      ? snapshot.shape === "ronde" && snapshot.deliveryDestination
        ? namedRoundMeasurements(snapshot.dims, lang)
        : measurements(snapshot.dims, lang)
      : null,
    snapshot.baseMaterial
      ? `${offerCopy[lang].base} : ${offerCopy[lang][snapshot.baseMaterial]}`
      : null,
    snapshot.deliveryDestination
      ? `${offerCopy[lang].destination} : ${offerCopy[lang][snapshot.deliveryDestination]}`
      : null,
    snapshot.duoName
      ? { fr: "Avec ", en: "With ", ar: "مع " }[lang] + snapshot.duoName
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
