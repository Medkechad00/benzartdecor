import { Document } from "./Document";
import { PublicMeasure } from "./PublicClient";
import { paths, type Language } from "@/lib/languages";
import { words } from "@/lib/words";
export function PilotLayout({
  lang,
  children,
}: {
  lang: Language;
  children: React.ReactNode;
}) {
  const t = words[lang];
  return (
    <Document lang={lang}>
      <header className="mast">
        <div className="wrap">
          <a className="brand" href={paths[lang].collection} dir="ltr">
            <img src="/marque.png" alt="" width="38" height="34" />
            BENZART <strong>DECOR</strong>
          </a>
          <a className="textlink" href={paths[lang].delivery}>
            {t.delivery}
          </a>
        </div>
      </header>
      <main id="contenu">{children}</main>
      <footer className="foot">
        <div className="wrap inlineLinks">
          <a href={paths[lang].collection}>{t.collection}</a>
          <a href={paths[lang].delivery}>{t.delivery}</a>
          <a href="/confidentialite/">{t.privacy}</a>
          <PublicMeasure lang={lang} />
        </div>
      </footer>
    </Document>
  );
}
