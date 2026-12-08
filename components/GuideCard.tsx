import type { CSSProperties } from "react";
import type { Language } from "@/lib/languages";
import type { guideCardData, guideVisual } from "@/lib/guides";
import { EditorialLink } from "./EditorialLink";
import { Picture } from "./Site";
import { editorialPhotos } from "@/lib/editorial-photos";
import Image from "next/image";
import { photoAssets, type GuideAsset } from "@/lib/guide-content";

export function GuideCard({
  title,
  summary,
  href,
  action,
  lang,
  visual,
  cardPhoto,
  heading: Heading = "h3",
}: ReturnType<typeof guideCardData> & {
  lang: Language;
  visual?: ReturnType<typeof guideVisual>;
  heading?: "h2" | "h3";
}) {
  const isAsset = cardPhoto && photoAssets.some((key) => key === cardPhoto.path);
  return (
    <article className="guideCard">
      {cardPhoto ? <div className="guideCardImage" style={{ "--guide-focus": cardPhoto.focus } as CSSProperties}>
        <Image src={isAsset ? editorialPhotos[cardPhoto.path as GuideAsset] : "/media/" + cardPhoto.path + "?guide=1"} alt={cardPhoto.alt} fill sizes="(max-width:760px) 90vw, 45vw" unoptimized={!isAsset} />
      </div> : visual && (
        <div
          className="guideCardImage"
          style={{ "--guide-focus": visual.focus } as CSSProperties}
        >
          <Picture
            photo={visual.photo}
            sizes="(max-width:760px) 90vw, (max-width:1440px) 45vw, 640px"
          />
        </div>
      )}
      <Heading className="guideCardTitle">{title}</Heading>
      <p>{summary}</p>
      <EditorialLink href={href} lang={lang}>
        {action}
      </EditorialLink>
    </article>
  );
}
