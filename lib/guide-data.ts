import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "./db";
import { buildSnapshotRows } from "./build-snapshot";
import type { Database } from "./database";
import { isLegacyGuide, type GuideKind, type GuideContent, guideContentSchema, guideUrl } from "./guide-content";
import { languages, paths, pageId, type Equivalent, type Language, type Links } from "./languages";
import { orderConditions } from "./order-content-data";
import { conditionText, type OrderConditions } from "./order-content";

export type PublishedGuide = {
  id: string;
  kind: GuideKind | null;
  position: number;
  language: Language;
  slug: string;
  content: GuideContent;
  home: number | null;
  dining: boolean;
  coffee: boolean;
};

const readPublishedGuides = unstable_cache(async () => {
  const captured = buildSnapshotRows<Database["public"]["Views"]["published_guides"]["Row"]>("published_guides");
  const [{ data, error }, terms] = await Promise.all([
    captured ? Promise.resolve({ data: captured, error: null }) : db().from("published_guides").select("*").order("position").order("id"), orderConditions(),
  ]);
  if (error) throw error;
  const guides: PublishedGuide[] = data.flatMap((row) => {
    const language = languages.find((lang) => lang === row.language);
    if (!row.id || !row.slug || !language || row.position === null) return [];
    return [{
      id: row.id, kind: isLegacyGuide(row.kind) ? row.kind : null, position: row.position,
      language, slug: row.slug, content: guideContentSchema.parse(row.content),
      home: row.home_slot, dining: row.dining === true, coffee: row.coffee === true,
    }];
  });
  return { guides, terms };
}, ["published-guides-v3"], { tags: ["guides", "order-conditions"], revalidate: 60 });

// Navigation and metadata need the published index, not the bodies of every
// translation. Expand a body's condition tokens only if a caller reads it.
// React's cache shares this work within a render, never between requests.
export const publishedGuides = cache(async (): Promise<PublishedGuide[]> => {
  const { guides, terms } = await readPublishedGuides();
  return guides.map((guide) => {
    let content: GuideContent | undefined;
    return {
      ...guide,
      get content() {
        return content ??= guideConditions(guide.content, guide.language, terms);
      },
    };
  });
});

export function guideConditions(page: GuideContent, language: Language, terms: OrderConditions): GuideContent {
  const render = (text: string) => conditionText(text, language, terms);
  return { ...page, intro: render(page.intro), meta: render(page.meta), summary: render(page.summary),
    next: { ...page.next, text: render(page.next.text) },
    sections: page.sections.map((block) => ({
      ...block, paragraphs: block.paragraphs.map(render),
      items: block.items?.map((item) => ({ ...item, text: render(item.text) })),
    })),
  };
}

export function guideLinks(guides: PublishedGuide[], id: string): Links {
  return Object.fromEntries(guides.filter((guide) => guide.id === id)
    .map((guide) => [guide.language, guideUrl(guide.language, guide.slug)]));
}

export async function publicGuideTo(lang: Language, href: string) {
  const [path, hash] = href.split("#", 2);
  if (!path.startsWith(paths[lang].guides) || path === paths[lang].guides) return href;
  const normalized = path.endsWith("/") ? path : path + "/";
  const match = (await publishedGuides()).find((guide) =>
    guide.language === lang && guideUrl(lang, guide.slug) === normalized);
  return match ? normalized + (hash ? "#" + hash : "") : undefined;
}

export async function resolveGuide(lang: Language, slug: string) {
  const guides = await publishedGuides();
  const guide = guides.find((row) => row.language === lang && row.slug === slug);
  return guide ? { guide, links: guideLinks(guides, guide.id) } : null;
}

export const staticPublicPage = (path: string, lang: Language) => {
  const id = pageId(path, lang);
  return isLegacyGuide(id) ? undefined : id as Exclude<Equivalent, GuideKind> | undefined;
};
