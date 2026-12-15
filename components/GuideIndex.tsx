import type { CSSProperties } from "react";
import Image from "next/image";
import type { Language } from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
import home from "@/lib/home-copy.json";
import { catalog } from "@/lib/db";
import { guideCardData, guideVisual } from "@/lib/guides";
import { publishedGuides } from "@/lib/guide-data";
import { editorialPhotos } from "@/lib/editorial-photos";
import { photoAssets, type GuideAsset } from "@/lib/guide-content";
import { PublicLink } from "./PublicLink";
import { UiIcon } from "./BrandIcons";
import { Crumbs, Picture } from "./Site";

type Card = ReturnType<typeof guideCardData> & {
  id: string;
  label: string;
  visual?: ReturnType<typeof guideVisual>;
};

/** Index rows after this one keep their text but drop the thumbnail. */
const thumbnailRows = 12;

function GuideVisual({ card, sizes, priority = false }: { card: Card; sizes: string; priority?: boolean }) {
  const { cardPhoto, visual } = card;
  if (cardPhoto) {
    const isAsset = photoAssets.some((key) => key === cardPhoto.path);
    return <Image src={isAsset ? editorialPhotos[cardPhoto.path as GuideAsset] : "/media/" + cardPhoto.path + "?guide=1"}
      alt="" fill sizes={sizes} unoptimized={!isAsset} preload={priority}
      fetchPriority={priority ? "high" : undefined} style={{ objectPosition: cardPhoto.focus }} />;
  }
  return visual ? <Picture photo={{ ...visual.photo, alt: "" }} sizes={sizes} priority={priority} /> : null;
}

const hasVisual = (card: Card) => !!(card.cardPhoto || card.visual);
const focusOf = (card: Card) => ({ "--guide-focus": card.cardPhoto?.focus ?? card.visual?.focus } as CSSProperties);

export async function GuideIndex({ lang }: { lang: Language }) {
  const t = labels[lang];
  const [models, allGuides] = await Promise.all([catalog(), publishedGuides()]);
  const cards: Card[] = allGuides
    .filter((guide) => guide.language === lang)
    .map((guide) => ({
      id: guide.id,
      label: guide.content.label,
      ...guideCardData(guide),
      visual: guide.kind ? guideVisual(models, lang, guide.kind, true) ?? guideVisual(models, lang, guide.kind) : undefined,
    }));
  const [lead, ...rest] = cards;
  return (
    <div className="wrap guideIndex guideLibrary">
      <Crumbs lang={lang} items={[[t.guides]]} />
      <header className="guideLibraryHead">
        <h1><span className="sectionHighlight">{home[lang].guides}</span></h1>
        <p className="sectionLead">{home[lang].sectionIntros.guides}</p>
      </header>

      {lead && (
        <article className="guideLead" data-photo={hasVisual(lead) || undefined}>
          <div className="guideFrame guideLeadImage" style={focusOf(lead)}>
            {hasVisual(lead)
              ? <GuideVisual card={lead} priority sizes="(max-width:760px) calc(100vw - 2.5rem), 62vw" />
              : <span className="guideFrameWord" aria-hidden="true">{lead.label || lead.title}</span>}
          </div>
          <div className="guideLeadCopy">
            {lead.label && <p className="guideLabel">{lead.label}</p>}
            <h2 className="guideCardTitle"><PublicLink href={lead.href} className="guideStretch">{lead.title}</PublicLink></h2>
            <p className="guideSummary">{lead.summary}</p>
            <span className="editorialLink guideCue" aria-hidden="true"><span>{lead.action}</span><UiIcon kind="out" lang={lang} /></span>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <ol className="guideIndexList">
          {rest.map((card, index) => (
            <li key={card.id} className="guideRow" data-photo={(hasVisual(card) && index < thumbnailRows - 1) || undefined}>
              <span className="guideRowNumber" aria-hidden="true">{String(index + 2).padStart(2, "0")}</span>
              <h2 className="guideCardTitle guideRowTitle"><PublicLink href={card.href} className="guideStretch">{card.title}</PublicLink></h2>
              <p className="guideSummary guideRowSummary">{card.summary}</p>
              {hasVisual(card) && index < thumbnailRows - 1 && (
                <div className="guideFrame guideRowImage" style={focusOf(card)}>
                  <GuideVisual card={card} sizes="(max-width:760px) 30vw, 16vw" />
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
