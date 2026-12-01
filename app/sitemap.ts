import type { MetadataRoute } from "next";
import { catalog, origin } from "@/lib/db";
import { languages, paths, pageIds, modelLinks } from "@/lib/languages";
import { publishedStories as readStories } from "@/lib/story-data";
import { storyPath } from "@/lib/client-stories";
import { publicModel } from "@/lib/publication";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [models, publishedStories] = await Promise.all([
    catalog(),
    readStories(),
  ]);
  const urls = [
    ...languages.flatMap((l) =>
      pageIds
        .filter((id) => id !== "projects" || publishedStories.length)
        .map((id) => paths[l][id]),
    ),
    ...models
      .filter((m) => publicModel(m, false))
      .flatMap((m) => Object.values(modelLinks(m))),
    ...publishedStories.flatMap((s) => languages.map((l) => storyPath(s, l))),
  ];
  return urls.map((url) => ({ url: new URL(url, origin).href }));
}
