import { StoryPage } from "@/components/StoryPage";
import { meta } from "@/lib/meta";
import { publishedStories } from "@/lib/story-data";
export async function generateMetadata() {
  return (await publishedStories()).length
    ? meta(
        "Réalisations",
        "Tables de l’atelier photographiées chez leurs propriétaires.",
        "/realisations/",
      )
    : { title: "Page introuvable", robots: { index: false } };
}
export default function Page() {
  return <StoryPage lang="fr" />;
}
