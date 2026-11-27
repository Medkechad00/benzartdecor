import { Delivery } from "@/components/Delivery";
import { meta } from "@/lib/meta";
import { catalog } from "@/lib/db";
import { isPilot } from "@/lib/languages";
export async function generateMetadata() {
  return meta(
    "Livraison de votre table au Maroc et à l’international",
    "Commandez une table fabriquée à Marrakech depuis votre pays de résidence. Découvrez le déroulement d’une livraison au Maroc ou d’une expédition internationale.",
    "/livraison/",
    (await catalog()).some(isPilot) ? "delivery" : undefined,
  );
}
export default async function Page() {
  return <Delivery translated={(await catalog()).some(isPilot)} />;
}
