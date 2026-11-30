import { Delivery } from "@/components/Delivery";
import { meta } from "@/lib/meta";


export async function generateMetadata() {
  return meta(
    "Livraison de votre table au Maroc et à l’international",
    "Commandez une table fabriquée à Marrakech depuis votre pays de résidence. Découvrez le déroulement d’une livraison au Maroc ou d’une expédition internationale.",
    "/livraison/",
  );
}
export default async function Page() {
  return <Delivery />;
}
