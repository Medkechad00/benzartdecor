import type { Metadata } from "next";
import { origin } from "./db";
export function meta(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: new URL(path, origin).href,
      siteName: "Benzart Decor",
      locale: "fr_MA",
      type: "website",
    },
  };
}
