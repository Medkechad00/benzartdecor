import { notFound } from "next/navigation";
import { catalog } from "@/lib/db";
import {
  paths,
  pageIds,
  tablePath,
  translationReady,
  modelLinks,
  type Language,
} from "@/lib/languages";
import { publishedStories as readStories } from "@/lib/story-data";
import {
  storyTitle,
  storyPath,
  storyDescription,
  storyLinks,
} from "@/lib/client-stories";
import { meta } from "@/lib/meta";
import labels from "@/lib/nav-copy.json";
import articles from "@/lib/article-copy.json";
import home from "@/lib/home-copy.json";
import { words } from "@/lib/words";
import { ProductPage } from "./ProductPage";
import { Delivery } from "./Delivery";
import { CollectionPage } from "./CollectionPage";
import { ContactPage, PolicyPage } from "./PublicInformation";
import { CustomProject } from "./CustomProject";
import { publicPageCopy } from "@/lib/public-page-copy";
import { projectCopy } from "@/lib/public-request-copy";
import { HomePage } from "./HomePage";
import { LocalizedArticle } from "./LocalizedArticle";
import { GuideIndex } from "./GuideIndex";
import { StoryPage } from "./StoryPage";
import { editorialPagesCopy } from "@/lib/editorial-pages-copy";
import { EditorialGuide } from "./EditorialGuide";
import { guideUrl, isLegacyGuide } from "@/lib/guide-content";
import { publishedGuides, resolveGuide, staticPublicPage } from "@/lib/guide-data";
import { legalCopy } from "@/lib/legal-copy";
type Lang = Exclude<Language, "fr">;
export type Props = { params: Promise<{ segments: string[] }> };
export async function staticParams(lang: Lang) {
  const [models, publishedStories, guides] = await Promise.all([
    catalog(),
    readStories(),
    publishedGuides(),
  ]);
  return [
    ...pageIds
      .filter(
        (id) => id !== "home" && !isLegacyGuide(id) && (id !== "projects" || publishedStories.length),
      )
      .map((id) => paths[lang][id]),
    ...models
      .filter((m) => translationReady(m, lang))
      .map((m) => tablePath(m, lang)),
    ...publishedStories.map((s) => storyPath(s, lang)),
    ...guides.filter((guide) => guide.language === lang).map((guide) => guideUrl(lang, guide.slug)),
  ].map((p) => ({ segments: p.split("/").slice(2, -1) }));
}
async function resolve(lang: Lang, props: Props) {
  const { segments } = await props.params,
    path = "/" + lang + "/" + segments.join("/") + "/",
    id = staticPublicPage(path, lang);
  if (path.startsWith(paths[lang].guides) && path !== paths[lang].guides) {
    const guide = segments.length === 2 && await resolveGuide(lang, segments[1]);
    return guide ? { kind: "guide", ...guide, path } as const : null;
  }
  const publishedStories = await readStories();
  if (id && (id !== "projects" || publishedStories.length))
    return { kind: "page", id, path } as const;
  const story = publishedStories.find((s) => storyPath(s, lang) === path);
  if (story) return { kind: "story", story, path } as const;
  const models = await catalog(),
    model = models.find(
      (m) => tablePath(m, lang) === path && translationReady(m, lang),
    );
  if (!model) return null;
  return { kind: "model", model, models, path } as const;
}
export async function translatedMeta(lang: Lang, props: Props) {
  const r = await resolve(lang, props),
    w = words[lang];
  if (!r) return { title: labels[lang].missing, robots: { index: false } };
  if (r.kind === "guide") return meta(r.guide.content.seoTitle || r.guide.content.title, r.guide.content.meta, r.path, r.links, lang);
  if (r.kind === "model") {
    const c = r.model.config.translations![lang]!;
    return meta(
      c.title.startsWith(r.model.name) ? c.title : r.model.name + " · " + c.title,
      c.description,
      r.path,
      modelLinks(r.model),
      lang,
    );
  }
  if (r.kind === "story") {
    const s = r.story;
    return meta(
      storyTitle(s, lang),
      storyDescription(s, lang),
      r.path,
      storyLinks(s, lang),
      lang,
    );
  }
  const id = r.id,
    a = articles[lang],
    t = labels[lang];
  if (id === "workshop") {
    const page = editorialPagesCopy[lang].workshop;
    return meta(page.title, page.meta, r.path, undefined, lang);
  }
  if (id === "delivery" || id === "contact" || id === "projects" || id === "project") {
    const copy = id === "project" ? projectCopy[lang] : publicPageCopy[lang][id];
    return meta(copy.title, copy.meta, r.path, undefined, lang);
  }
  if (id === "privacy" || id === "legal") {
    const copy = legalCopy[lang][id];
    return meta(copy.title, copy.meta, r.path, undefined, lang);
  }
  const [title, desc] = id === "collection"
    ? [w.collectionTitle, w.collectionIntro]
    : id === "coffee"
      ? [a.coffee[0], a.coffee[1]]
      : id === "guides"
          ? [home[lang].guides, home[lang].sectionIntros.guides]
          : [t[id], t.footer];
  return meta(title, desc, r.path, undefined, lang);
}
export async function TranslatedPage({
  lang,
  props,
}: {
  lang: Lang;
  props: Props;
}) {
  const r = await resolve(lang, props);
  if (!r) notFound();
  if (r.kind === "guide") return <EditorialGuide lang={lang} id={r.guide.kind} page={r.guide.content} />;
  if (r.kind === "model") return <ProductPage lang={lang} model={r.model} models={r.models} />;
  if (r.kind === "story") return <StoryPage lang={lang} slug={r.story.id} />;
  switch (r.id) {
    case "home":
      return <HomePage lang={lang} />;
    case "delivery":
      return <Delivery lang={lang} />;
    case "guides":
      return <GuideIndex lang={lang} />;
    case "projects":
      return <StoryPage lang={lang} />;
    case "collection":
    case "coffee":
      return <CollectionPage id={r.id} lang={lang} />;
    case "project":
      return <CustomProject lang={lang} />;
    case "contact":
      return <ContactPage lang={lang} />;
    case "privacy":
    case "legal":
      return <PolicyPage lang={lang} id={r.id} />;
    case "workshop":
      return <LocalizedArticle lang={lang} id={r.id} />;
    default:
      notFound();
  }
}
