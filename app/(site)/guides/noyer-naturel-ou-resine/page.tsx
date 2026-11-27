import { PlateauGuide } from "@/components/PlateauGuide";
import { meta } from "@/lib/meta";
export const metadata = meta(
  "Noyer naturel ou table rivière pour votre salle à manger",
  "Comparez la forme des rives, la finition et le veinage des plateaux avant de choisir votre table en noyer.",
  "/guides/noyer-naturel-ou-resine/",
);
export default function Page() {
  return <PlateauGuide budget={false} />;
}
