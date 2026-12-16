import { PublicHeader } from "./PublicScroll";
import { DeferredArabicSemibold } from "./DeferredArabicSemibold";
import { Document } from "./Document";
import { Brand } from "./Site";
import { FooterReview } from "./component-review/FooterReview";
import { ContactReview } from "./component-review/ContactReview";
import "./component-review/preview.css";
import { PublicMeasure } from "./PublicClient";
import { LocaleNavigation, RoutesProvider } from "./LocaleNavigation";
import { catalog, settings } from "@/lib/db";
import {
  languages,
  pageIds,
  equivalents,
  modelLinks,
  type Language,
} from "@/lib/languages";
import { publishedStories as readStories } from "@/lib/story-data";
import { storyPath } from "@/lib/client-stories";
import { isLegacyGuide } from "@/lib/guide-content";
import { guideLinks, publishedGuides } from "@/lib/guide-data";
import { previewFixturesEnabled } from "@/lib/publication";
export async function PublicLayout({
  lang,
  children,
  deferArabicSemibold = false,
}: {
  lang: Language;
  children: React.ReactNode;
  deferArabicSemibold?: boolean;
}) {
  const [models, s, publishedStories, guides] = await Promise.all([
      catalog(),
      settings(),
      readStories(),
      publishedGuides(),
    ]);
  const entries = [
    ...pageIds
      .filter((id) => !isLegacyGuide(id) && (id !== "projects" || publishedStories.length))
      .map((id) => ({ id, links: equivalents(id) })),
    ...[...new Map(guides.map((guide) => [guide.id, guide])).values()].map((guide) => ({
      id: guide.kind ?? guide.id, links: guideLinks(guides, guide.id),
    })),
    ...models.map((m) => ({ id: m.id, links: modelLinks(m), version: m.version })),
    ...publishedStories.map((s) => ({
      id: s.id,
      links: Object.fromEntries(languages.map((l) => [l, storyPath(s, l)])),
    })),
  ];
  return (
    <Document lang={lang} publicSite componentReview deferArabicSemibold={deferArabicSemibold}>
      {deferArabicSemibold && <DeferredArabicSemibold />}
      <RoutesProvider value={entries}>
        <PublicHeader>
          <div className="wrap">
            <Brand lang={lang} />
            <LocaleNavigation
              lang={lang}
              componentReview
              reviewBrand={<Brand lang={lang} />}
              reviewContacts={<ContactReview lang={lang} settings={s} />}
            />
          </div>
        </PublicHeader>
        {process.env.VERCEL_ENV === "preview" && process.env.SITE_LIVE === "false" &&
          <aside className="publicEnvironmentNotice" data-environment="recette" role="note">
            {(previewFixturesEnabled(process.env)
              ? { fr: "Recette · données de démonstration", en: "Test environment · demonstration data", ar: "بيئة اختبار · بيانات تجريبية" }
              : { fr: "Aperçu privé", en: "Private preview", ar: "معاينة خاصة" })[lang]}
          </aside>}
        <main id="contenu">{children}</main>
        <FooterReview lang={lang} settings={s} showProjects={publishedStories.length > 0}>
          <PublicMeasure lang={lang} />
        </FooterReview>
      </RoutesProvider>
    </Document>
  );
}
