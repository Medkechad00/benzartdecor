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
import { EditorialLink } from "./EditorialLink";
import { PublicLink } from "./PublicLink";
import { Crumbs, Picture } from "./Site";

type Card = ReturnType<typeof guideCardData> & { visual?: ReturnType<typeof guideVisual> };

function GuideVisual({ card, sizes, priority = false }: { card: Card; sizes: string; priority?: boolean }) {
  const { cardPhoto, visual } = card;
  if (cardPhoto) {
    const isAsset = photoAssets.some((key) => key === cardPhoto.path);
    return <Image src={isAsset ? editorialPhotos[cardPhoto.path as GuideAsset] : "/media/" + cardPhoto.path + "?guide=1"}
      alt={cardPhoto.alt} fill sizes={sizes} unoptimized={!isAsset} preload={priority}
      style={{ objectPosition: cardPhoto.focus }} />;
  }
  return visual ? <Picture photo={visual.photo} sizes={sizes} priority={priority} /> : null;
}

function focusOf(card: Card) {
  return { "--guide-focus": card.cardPhoto?.focus ?? card.visual?.focus } as CSSProperties;
}

export async function GuideIndex({ lang }: { lang: Language }) {
  const t = labels[lang];
  const [models, allGuides] = await Promise.all([catalog(), publishedGuides()]);
  const cards: (Card & { id: string })[] = allGuides
    .filter((guide) => guide.language === lang)
    .map((guide) => ({
      id: guide.id,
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
        <article className="guideLead">
          <PublicLink href={lead.href} className="guideLeadImage guideFrame" style={focusOf(lead)} tabIndex={-1} aria-hidden="true">
            <GuideVisual card={lead} priority sizes="(max-width:760px) 100vw, 62vw" />
          </PublicLink>
          <div className="guideLeadCopy">
            <h2 className="guideCardTitle">{lead.title}</h2>
            <p>{lead.summary}</p>
            <EditorialLink href={lead.href} lang={lang}>{lead.action}</EditorialLink>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <ul className="guideShelfGrid" data-count={rest.length}>
          {rest.map((card) => (
            <li key={card.id} className="guideShelfItem">
              <PublicLink href={card.href} className="guideShelfImage guideFrame" style={focusOf(card)} tabIndex={-1} aria-hidden="true">
                <GuideVisual card={card} sizes="(max-width:760px) 100vw, (max-width:1200px) 50vw, 25vw" />
              </PublicLink>
              <h2 className="guideCardTitle">{card.title}</h2>
              <p>{card.summary}</p>
              <EditorialLink href={card.href} lang={lang}>{card.action}</EditorialLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
