import { StoryPage } from "@/components/StoryPage";
import { meta } from "@/lib/meta";
import { paths } from "@/lib/languages";
import { publicPageCopy } from "@/lib/public-page-copy";
import { publishedStories } from "@/lib/story-data";

export async function generateMetadata() {
  const copy = publicPageCopy.fr.projects;
  return (await publishedStories()).length
    ? meta(copy.title, copy.meta, paths.fr.projects)
    : { title: "Page introuvable", robots: { index: false } };
}

export default function Page() {
  return <StoryPage lang="fr" />;
}
