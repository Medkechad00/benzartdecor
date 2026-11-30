import type { MetadataRoute } from "next";
import { catalog, origin } from "@/lib/db";
import { languages, paths, pageIds, modelLinks } from "@/lib/languages";
import { publishedStories, storyPath } from "@/lib/client-stories";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await catalog();
  const urls = [
    ...languages.flatMap((l) =>
      pageIds
        .filter((id) => id !== "projects" || publishedStories.length)
        .map((id) => paths[l][id]),
    ),
    ...models.flatMap((m) => Object.values(modelLinks(m))),
    ...publishedStories.flatMap((s) => languages.map((l) => storyPath(s, l))),
  ];
  return urls.map((url) => ({ url: new URL(url, origin).href }));
}
