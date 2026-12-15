import { GuideIndex } from "@/components/GuideIndex";
import { meta } from "@/lib/meta";
export const metadata = meta(
  "Les guides de l’atelier",
  "Choisir les dimensions, le plateau et le budget de sa table en noyer.",
  "/guides/",
);
export default function Page() {
  return <GuideIndex lang="fr" />;
}
