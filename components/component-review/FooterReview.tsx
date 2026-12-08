import type { ReactNode } from "react";
import { paths, type Language } from "@/lib/languages";
import navCopy from "@/lib/nav-copy.json";
import reviewCopy from "@/lib/component-review-copy.json";
import { words } from "@/lib/words";
import { SplitAction } from "./Preview";
import { ContactReview } from "./ContactReview";
import type { Settings } from "@/lib/db";

export function FooterReview({
  lang,
  children,
  showProjects = false,
  settings,
}: {
  lang: Language;
  children?: ReactNode;
  showProjects?: boolean;
  settings: Settings;
}) {
  const t = reviewCopy[lang];
  const nav = navCopy[lang];
  const p = paths[lang];
  const year = new Date().getFullYear();
  const copyright = t.rights.replace("{year}", String(year));
  const [beforeBrand, afterBrand] = copyright.split("Benzart Decor");
  const [beforeStudio, afterStudio] = t.studioCredit.split("Bidaya");

  return (
    <footer className="reviewFooter">
      <div className="wrap">
        <div className="reviewFooterGrid">
          <section className="reviewFooterTalk">
            <h2>{t.footerTitle}</h2>
            <p>{t.footerBody}</p>
            <SplitAction href={p.contact} lang={lang} tone="dark">
              {t.footerAction}
            </SplitAction>
          </section>
          <ContactReview lang={lang} settings={settings} />
          <div className="reviewFooterDirectory">
            <nav className="reviewFooterLinks" aria-label={t.chooseTitle}>
              <h3>{t.chooseTitle}</h3>
              <ul>
                <li>
                  <a href={p.collection}>{nav.collection}</a>
                </li>
                <li>
                  <a href={p.coffee}>{nav.coffee}</a>
                </li>
                <li>
                  <a href={p.project}>{nav.project}</a>
                </li>
                {showProjects && (
                  <li>
                    <a href={p.projects}>{nav.projects}</a>
                  </li>
                )}
              </ul>
            </nav>
            <nav className="reviewFooterLinks" aria-label={t.prepareTitle}>
              <h3>{t.prepareTitle}</h3>
              <ul>
                <li>
                  <a href={p.guides}>{nav.guides}</a>
                </li>
                <li>
                  <a href={p.delivery}>{words[lang].delivery}</a>
                </li>
                <li>
                  <a href={p.contact}>{nav.contact}</a>
                </li>
                <li>
                  <a href={p.privacy}>{nav.privacy}</a>
                </li>
                <li>
                  <a href={p.legal}>{nav.legal}</a>
                </li>
              </ul>
            </nav>
            {children}
          </div>
        </div>
        <div className="reviewFooterBottom">
          <p>
            {beforeBrand}
            <bdi dir="ltr">Benzart Decor</bdi>
            {afterBrand}
          </p>
          <p>
            {beforeStudio}
            <a className="reviewStudio" href="https://bidayalab.com/">
              <bdi dir="ltr">Bidaya</bdi>
            </a>
            {afterStudio}
          </p>
        </div>
      </div>
    </footer>
  );
}
