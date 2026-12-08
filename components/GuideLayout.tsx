import type { CSSProperties, ReactNode } from "react";
import { paths, type Language } from "@/lib/languages";
import type { guideVisual } from "@/lib/guides";
import nav from "@/lib/nav-copy.json";
import { Crumbs, Picture } from "./Site";

export function GuideLayout({
  lang,
  label,
  title,
  intro,
  visual,
  children,
}: {
  lang: Language;
  label: string;
  title: string;
  intro: string;
  visual?: ReturnType<typeof guideVisual>;
  children: ReactNode;
}) {
  return (
    <div className="wrap guidePage">
      <header className="guideOpening">
        <div className="guideOpeningCopy">
          <Crumbs
            lang={lang}
            items={[[nav[lang].guides, paths[lang].guides], [label]]}
          />
          <h1>{title}</h1>
          <p className="sectionLead">{intro}</p>
        </div>
        {visual && (
          <div
            className="guideOpeningPhoto"
            style={{ "--guide-focus": visual.focus } as CSSProperties}
          >
            <Picture
              photo={visual.photo}
              priority
              sizes="(max-width:760px) 90vw, (max-width:1440px) 54vw, 760px"
            />
          </div>
        )}
      </header>
      <div className="editorial guideBody">{children}</div>
    </div>
  );
}
