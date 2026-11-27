import type { Metadata } from "next";
import { origin } from "./db";
import { alternatives, type Equivalent, type Language } from "./languages";
export function meta(
  title: string,
  description: string,
  path: string,
  equivalent?: Equivalent,
  lang: Language = "fr",
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
      ...(equivalent ? { languages: alternatives(equivalent) } : {}),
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
