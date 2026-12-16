import type { Language } from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
import home from "@/lib/home-copy.json";
import { catalog } from "@/lib/db";
import { guideCardData, guideVisual } from "@/lib/guides";
import { publishedGuides } from "@/lib/guide-data";
import { GuideFolio } from "./GuideFolio";
import { Crumbs } from "./Site";

export async function GuideIndex({ lang }: { lang: Language }) {
  const t = labels[lang];
  const [models, allGuides] = await Promise.all([catalog(), publishedGuides()]);
  const guides = allGuides.filter((guide) => guide.language === lang);
  return (
    <div className="wrap guideIndex">
      <Crumbs lang={lang} items={[[t.guides]]} />
      <div className="pageIntro">
        <h1><span className="sectionHighlight">{home[lang].guides}</span></h1>
        <p>{home[lang].sectionIntros.guides}</p>
      </div>
      <GuideFolio
        lang={lang}
        guides={guides.map((guide) => ({
          id: guide.id,
          ...guideCardData(guide),
          visual: guide.kind ? guideVisual(models, lang, guide.kind, true) ?? guideVisual(models, lang, guide.kind) : undefined,
        }))}
      />
    </div>
  );
}
