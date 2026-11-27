export const languages = ["fr", "ar", "en"] as const;
export type Language = (typeof languages)[number];
export const languageNames = { fr: "Français", ar: "العربية", en: "English" };
export const pilotSlug = "bords-naturels";
export const paths = {
  fr: {
    collection: "/tables-a-manger/",
    model: "/tables-a-manger/bords-naturels/",
    delivery: "/livraison/",
    guide: "/guides/dimensions-table-a-manger/",
  },
  en: {
    collection: "/en/dining-tables/",
    model: "/en/dining-tables/bords-naturels/",
    delivery: "/en/delivery/",
    guide: "/en/dining-table-dimensions/",
  },
  ar: {
    collection: "/ar/tawilat-taam/",
    model: "/ar/tawilat-taam/bords-naturels/",
    delivery: "/ar/tawsil/",
    guide: "/ar/maqasat/",
  },
} as const;
export type Equivalent = keyof typeof paths.fr;
export function alternatives(key: Equivalent) {
  return Object.fromEntries(languages.map((lang) => [lang, paths[lang][key]]));
}
export function isPilot(m: { slug: string; category: string }) {
  return m.category === "tables-a-manger" && m.slug === pilotSlug;
}
