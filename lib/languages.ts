import type { Model } from "./domain";
export const languages = ["fr", "en", "ar"] as const;
export type Language = (typeof languages)[number];
export const languageNames = { fr: "Français", en: "English", ar: "العربية" };
export const paths = {
  fr: {
    home: "/",
    collection: "/tables-a-manger/",
    coffee: "/tables-basses/",
    project: "/projet-sur-mesure/",
    workshop: "/atelier-et-commande/",
    delivery: "/livraison/",
    guides: "/guides/",
    guide: "/guides/dimensions-table-a-manger/",
    coffeeGuide: "/guides/dimensions-table-basse/",
    budget: "/guides/prix-table-noyer/",
    material: "/guides/noyer-naturel-ou-resine/",
    abroad: "/guides/commander-depuis-etranger/",
    contact: "/contact/",
    legal: "/mentions-legales/",
    privacy: "/confidentialite/",
    projects: "/realisations/",
  },
  en: {
    home: "/en/",
    collection: "/en/dining-tables/",
    coffee: "/en/coffee-tables/",
    project: "/en/custom-project/",
    workshop: "/en/workshop-and-orders/",
    delivery: "/en/delivery/",
    guides: "/en/guides/",
    guide: "/en/guides/dining-table-dimensions/",
    coffeeGuide: "/en/guides/coffee-table-dimensions/",
    budget: "/en/guides/walnut-table-budget/",
    material: "/en/guides/walnut-or-resin/",
    abroad: "/en/guides/order-from-abroad/",
    contact: "/en/contact/",
    legal: "/en/legal-notice/",
    privacy: "/en/privacy/",
    projects: "/en/completed-projects/",
  },
  ar: {
    home: "/ar/",
    collection: "/ar/tawilat-taam/",
    coffee: "/ar/tawilat-qahwa/",
    project: "/ar/mashrou-khas/",
    workshop: "/ar/alwarsha-wattalab/",
    delivery: "/ar/tawsil/",
    guides: "/ar/adilla/",
    guide: "/ar/adilla/maqasat/",
    coffeeGuide: "/ar/adilla/maqasat-tawilat-qahwa/",
    budget: "/ar/adilla/taklifat-tawila/",
    material: "/ar/adilla/jawz-aw-ratinj/",
    abroad: "/ar/adilla/talab-min-alkharij/",
    contact: "/ar/tawasol/",
    legal: "/ar/ishaar-qanouni/",
    privacy: "/ar/khousoussiya/",
    projects: "/ar/injazat/",
  },
} as const;
export type Equivalent = keyof typeof paths.fr;
export type Links = Partial<Record<Language, string>>;
export const pageIds = Object.keys(paths.fr) as Equivalent[];
export function equivalents(key: Equivalent): Links {
  return Object.fromEntries(languages.map((lang) => [lang, paths[lang][key]]));
}
export function pageId(path: string, lang: Language) {
  return pageIds.find((key) => paths[lang][key] === path);
}
export function collectionId(category: Model["category"]) {
  return category === "tables-basses" ? "coffee" : "collection";
}
export function tablePath(
  model: Pick<Model, "category" | "slug">,
  lang: Language,
) {
  return paths[lang][collectionId(model.category)] + model.slug + "/";
}
export function guideId(category: Model["category"]) {
  return category === "tables-basses" ? "coffeeGuide" : "guide";
}
export function translationReady(m: Model, lang: Language) {
  if (lang === "fr") return true;
  const t = m.config.translations?.[lang];
  return Boolean(
    t?.title?.trim() &&
      t.description?.trim() &&
      t.wood?.trim() &&
      m.config.images.every((photo) => t.alts?.[photo.path]?.trim()) &&
      m.config.finishes.every((finish) => t.finishes?.[finish]?.trim()),
  );
}
export function modelLinks(m: Model): Links {
  return Object.fromEntries(
    languages
      .filter((l) => translationReady(m, l))
      .map((l) => [l, tablePath(m, l)]),
  );
}
