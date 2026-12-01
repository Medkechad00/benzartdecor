import { Document } from "./Document";
import { Brand } from "./Site";
import { PublicMeasure } from "./PublicClient";
import { LocaleNavigation, RoutesProvider } from "./LocaleNavigation";
import { catalog, settings } from "@/lib/db";
import {
  languages,
  paths,
  pageIds,
  equivalents,
  modelLinks,
  type Language,
} from "@/lib/languages";
import { publishedStories as readStories } from "@/lib/story-data";
import { storyPath } from "@/lib/client-stories";
import nav from "@/lib/nav-copy.json";
export async function PublicLayout({
  lang,
  children,
}: {
  lang: Language;
  children: React.ReactNode;
}) {
  const [models, s, publishedStories] = await Promise.all([
      catalog(),
      settings(),
      readStories(),
    ]),
    t = nav[lang];
  const entries = [
    ...pageIds
      .filter((id) => id !== "projects" || publishedStories.length)
      .map((id) => ({ id, links: equivalents(id) })),
    ...models.map((m) => ({ id: m.id, links: modelLinks(m) })),
    ...publishedStories.map((s) => ({
      id: s.id,
      links: Object.fromEntries(languages.map((l) => [l, storyPath(s, l)])),
    })),
  ];
  return (
    <Document lang={lang} publicSite>
      <RoutesProvider value={entries}>
        <header className="mast">
          <div className="wrap">
            <Brand lang={lang} />
            <LocaleNavigation lang={lang} />
          </div>
        </header>
        <main id="contenu">{children}</main>
        <footer className="foot">
          <div className="wrap footgrid">
            <div>
              <Brand lang={lang} />
              <p>{t.footer}</p>
            </div>
            <div>
              {(["guides", "delivery", "contact"] as const).map((id) => (
                <a key={id} href={paths[lang][id]}>
                  {t[id]}
                </a>
              ))}
              {publishedStories.length > 0 && (
                <a href={paths[lang].projects}>{t.projects}</a>
              )}
            </div>
            <div>
              {s.instagram && <a href={s.instagram}>Instagram</a>}
              <a href={paths[lang].privacy}>{t.privacy}</a>
              <a href={paths[lang].legal}>{t.legal}</a>
              <PublicMeasure lang={lang} />
            </div>
          </div>
        </footer>
      </RoutesProvider>
    </Document>
  );
}
