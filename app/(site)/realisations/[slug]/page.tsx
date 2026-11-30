import { notFound } from "next/navigation";
import { StoryPage } from "@/components/StoryPage";
import { publishedStories, storyPath } from "@/lib/client-stories";
import { languages } from "@/lib/languages";
import { meta } from "@/lib/meta";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const s = publishedStories.find((s) => s.slug === slug);
  if (!s) notFound();
  return meta(
    s.copy.fr.title,
    s.copy.fr.description,
    storyPath(s, "fr"),
    Object.fromEntries(languages.map((l) => [l, storyPath(s, l)])),
  );
}
export default async function Page({ params }: Props) {
  return <StoryPage lang="fr" slug={(await params).slug} />;
}
