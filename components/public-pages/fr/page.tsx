import { HomePage } from "@/components/HomePage";
import { meta } from "@/lib/meta";
import copy from "@/lib/home-copy.json";
export const revalidate = 60;
export const metadata = meta(
  "Tables en noyer massif sur mesure au Maroc",
  copy.fr.intro,
  "/",
);
export default function Page() {
  return <HomePage lang="fr" />;
}
