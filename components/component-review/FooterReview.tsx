import { PublicLink } from "../PublicLink";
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
  const studioName = "Mohamed Elkechchad";
  const [beforeStudio, afterStudio] = t.studioCredit.split(studioName);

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
                  <PublicLink href={p.collection}>{nav.collection}</PublicLink>
                </li>
                <li>
                  <PublicLink href={p.coffee}>{nav.coffee}</PublicLink>
                </li>
                <li>
                  <PublicLink href={p.project}>{nav.project}</PublicLink>
                </li>
                {showProjects && (
                  <li>
                    <PublicLink href={p.projects}>{nav.projects}</PublicLink>
                  </li>
                )}
              </ul>
            </nav>
            <nav className="reviewFooterLinks" aria-label={t.prepareTitle}>
              <h3>{t.prepareTitle}</h3>
              <ul>
                <li>
                  <PublicLink href={p.guides}>{nav.guides}</PublicLink>
                </li>
                <li>
                  <PublicLink href={p.delivery}>{words[lang].delivery}</PublicLink>
                </li>
                <li>
                  <PublicLink href={p.contact}>{nav.contact}</PublicLink>
                </li>
                <li>
                  <PublicLink href={p.privacy}>{nav.privacy}</PublicLink>
                </li>
                <li>
                  <PublicLink href={p.legal}>{nav.legal}</PublicLink>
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
            <PublicLink className="reviewStudio" href="https://wa.me/212679310770">
              <bdi dir="ltr">{studioName}</bdi>
            </PublicLink>
            {afterStudio}
          </p>
        </div>
      </div>
    </footer>
  );
}
