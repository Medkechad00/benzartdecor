import type { CSSProperties } from "react";
import Image from "next/image";
import type { Language } from "@/lib/languages";
import type { guideCardData, guideVisual } from "@/lib/guides";
import { editorialPhotos } from "@/lib/editorial-photos";
import { photoAssets, type GuideAsset } from "@/lib/guide-content";
import { PublicLink } from "./PublicLink";
import { UiIcon } from "./BrandIcons";

// Listing-only card grid ("Folio"). The shared GuideCard stays as is for the
// home page and TranslatedPage.
type Desk = "lead" | "trio" | "pair" | "wide";
type Tab = "lead" | "half" | "wide";
export type FolioGuide = ReturnType<typeof guideCardData> & {
  id: string;
  visual?: ReturnType<typeof guideVisual>;
};

/** Deterministic spans: a lead, then threes (desktop) or twos (tablet); a
 *  leftover single card becomes a wide row card, two leftovers a pair. */
export function folioSlots(count: number): { desk: Desk; tab: Tab }[] {
  const rest = count - 1;
  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return { desk: "lead", tab: "lead" };
    const j = i - 1;
    const desk: Desk =
      rest % 3 === 1 && j === rest - 1 ? "wide"
        : rest % 3 === 2 && j >= rest - 2 ? "pair"
          : "trio";
    const tab: Tab = rest % 2 === 1 && j === rest - 1 ? "wide" : "half";
    return { desk, tab };
  });
}

/** A row of cards with no lead (related guides at the end of a guide):
 *  threes on desktop, a closing pair or wide card; twos on tablet. */
export function rowSlots(count: number): { desk: Desk; tab: Tab }[] {
  return Array.from({ length: count }, (_, j) => ({
    desk: count % 3 === 1 && j === count - 1 ? "wide" : count % 3 === 2 && j >= count - 2 ? "pair" : "trio",
    tab: count % 2 === 1 && j === count - 1 ? "wide" : "half",
  }));
}

const sizes: Record<Desk, string> = {
  lead: "(max-width: 639px) 92vw, (max-width: 1023px) 90vw, 62vw",
  trio: "(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 30vw",
  pair: "(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 46vw",
  wide: "(max-width: 639px) 92vw, 45vw",
};

function FolioPhoto({ guide, desk }: { guide: FolioGuide; desk: Desk }) {
  const lead = desk === "lead";
  const { cardPhoto, visual } = guide;
  if (cardPhoto) {
    const isAsset = photoAssets.some((key) => key === cardPhoto.path);
    return (
      <div className="folioMedia" style={{ "--guide-focus": cardPhoto.focus } as CSSProperties}>
        <Image
          src={isAsset ? editorialPhotos[cardPhoto.path as GuideAsset] : "/media/" + cardPhoto.path + "?guide=1"}
          alt={cardPhoto.alt}
          fill
          sizes={sizes[desk]}
          preload={lead}
          unoptimized={!isAsset}
        />
      </div>
    );
  }
  if (visual) {
    return (
      <div className="folioMedia" style={{ "--guide-focus": visual.focus } as CSSProperties}>
        <Image src={"/media/" + visual.photo.path} alt={visual.photo.alt} fill sizes={sizes[desk]} preload={lead} quality={85} />
      </div>
    );
  }
  return (
    <div className="folioMedia folioMediaEmpty">
      <Image className="folioMark" src="/marque.png" alt="" width={150} height={75} />
    </div>
  );
}

export function GuideFolio({ guides, lang, layout = "folio", heading: Heading = "h2" }: {
  guides: FolioGuide[]; lang: Language; layout?: "folio" | "row"; heading?: "h2" | "h3";
}) {
  const slots = layout === "row" ? rowSlots(guides.length) : folioSlots(guides.length);
  return (
    <ul className="folioGrid" role="list">
      {guides.map((guide, i) => {
        const { desk, tab } = slots[i];
        const titleId = "guide-" + guide.id;
        return (
          <li key={guide.id} className="folioItem" data-desk={desk} data-tab={tab}>
            <PublicLink href={guide.href} className="folioCard" aria-labelledby={titleId}>
              <FolioPhoto guide={guide} desk={desk} />
              <div className="folioText">
                <Heading id={titleId} className="guideCardTitle folioTitle">{guide.title}</Heading>
                {guide.summary ? <p>{guide.summary}</p> : null}
                <span className="folioAction" aria-hidden="true">
                  <span>{guide.action}</span>
                  <UiIcon kind="out" lang={lang} />
                </span>
              </div>
            </PublicLink>
          </li>
        );
      })}
    </ul>
  );
}
