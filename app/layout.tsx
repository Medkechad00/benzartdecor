import "@fontsource/fahkwang/latin-400.css";
import "@fontsource/fahkwang/latin-700.css";
import "./globals.css";
import type { Metadata } from "next";
import { origin, indexable } from "@/lib/db";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: "Benzart Decor", template: "%s | Benzart Decor" },
  robots: { index: indexable, follow: indexable },
  icons: { icon: "/marque.png" },
  other: { "page-type": "product", "site-kind": "other" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-type="product">
      <body
        className={
          process.env.NEXT_PUBLIC_LICENSED_FONTS === "true" ? "licensed" : ""
        }
      >
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
