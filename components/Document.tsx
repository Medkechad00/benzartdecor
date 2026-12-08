import "@fontsource/fahkwang/latin-400.css";
import "@fontsource/fahkwang/latin-700.css";
import "@/app/globals.css";
import "@/app/public-ui.css";
import "@/app/home-review.css";
import "@/app/guide-ui.css";
import "@/app/final-public-editorial.css";
import "@/app/public-request.css";
import "@/app/home-composition.css";
import { words } from "@/lib/words";
import type { Language } from "@/lib/languages";
import type { Metadata } from "next";
import { origin, indexable } from "@/lib/db";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: "Benzart Decor", template: "%s | Benzart Decor" },
  robots: { index: indexable, follow: indexable },
  icons: { icon: "/marque.png" },
  other: { "page-type": "product", "site-kind": "other" },
};
export function Document({
  children,
  lang = "fr",
  publicSite = false,
  componentReview = false,
}: {
  children: React.ReactNode;
  lang?: Language;
  publicSite?: boolean;
  componentReview?: boolean;
}) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-type="product">
      <body
        className={[
          publicSite && "publicSite",
          componentReview && "componentReview",
          process.env.NEXT_PUBLIC_LICENSED_FONTS === "true" && "licensed",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <a className="skip" href="#contenu">
          {words[lang].skip}
        </a>
        {children}
      </body>
    </html>
  );
}
