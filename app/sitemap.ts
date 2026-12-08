import type { MetadataRoute } from "next";
import { catalog, origin } from "@/lib/db";
import { languages, paths, pageIds, modelLinks } from "@/lib/languages";
import { publishedStories as readStories } from "@/lib/story-data";
import { storyPath } from "@/lib/client-stories";
import { publicModel } from "@/lib/publication";
import { guideUrl, isLegacyGuide } from "@/lib/guide-content";
import { publishedGuides } from "@/lib/guide-data";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [models, publishedStories, guides] = await Promise.all([
    catalog(),
    readStories(),
    publishedGuides(),
  ]);
  const urls = [
    ...languages.flatMap((l) =>
      pageIds
        .filter((id) => !isLegacyGuide(id) && (id !== "projects" || publishedStories.length))
        .map((id) => paths[l][id]),
    ),
    ...guides.map((guide) => guideUrl(guide.language, guide.slug)),
    ...models
      .filter((m) => publicModel(m, false))
      .flatMap((m) => Object.values(modelLinks(m))),
    ...publishedStories.flatMap((s) => languages.map((l) => storyPath(s, l))),
  ];
  return urls.map((url) => ({ url: new URL(url, origin).href }));
}
