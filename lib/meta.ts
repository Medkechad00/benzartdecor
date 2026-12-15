import type { Metadata } from "next";
import { origin } from "./db";
import { equivalents, pageId, type Language, type Links } from "./languages";
export function meta(
  title: string,
  description: string,
  path: string,
  links?: Links,
  lang: Language = "fr",
): Metadata {
  const id = pageId(path, lang);
  return {
    title: /\|\s*(?:Benzart Decor|بنزارت ديكور)\s*$/i.test(title) ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      languages: links ?? (id ? equivalents(id) : undefined),
    },
    openGraph: {
      title,
      description,
      url: new URL(path, origin).href,
      siteName: "Benzart Decor",
      locale: { fr: "fr_MA", en: "en_GB", ar: "ar_MA" }[lang],
      type: "website",
    },
  };
}
