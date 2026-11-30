import { notFound } from "next/navigation";
import { StoryPage } from "@/components/StoryPage";
import { publishedStories } from "@/lib/story-data";
import { storyTitle, storyPath } from "@/lib/client-stories";
import { languages } from "@/lib/languages";
import { meta } from "@/lib/meta";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const s = (await publishedStories()).find((s) => s.id === slug);
  if (!s) notFound();
  return meta(
    storyTitle(s, "fr"),
    (s.translations.fr || s.original).slice(0, 165),
    storyPath(s, "fr"),
    Object.fromEntries(languages.map((l) => [l, storyPath(s, l)])),
  );
}
export default async function Page({ params }: Props) {
  return <StoryPage lang="fr" slug={(await params).slug} />;
}
