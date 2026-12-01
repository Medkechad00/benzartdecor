import { notFound } from "next/navigation";
import { StoryPage } from "@/components/StoryPage";
import { publishedStories } from "@/lib/story-data";
import { storyTitle, storyPath, storyDescription, storyLinks } from "@/lib/client-stories";
import { meta } from "@/lib/meta";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const s = (await publishedStories()).find((s) => s.id === slug);
  if (!s) notFound();
  return meta(
    storyTitle(s, "fr"),
    storyDescription(s, "fr"),
    storyPath(s, "fr"),
    storyLinks(s, "fr"),
  );
}
export default async function Page({ params }: Props) {
  return <StoryPage lang="fr" slug={(await params).slug} />;
}
