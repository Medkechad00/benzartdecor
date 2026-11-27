import { PlateauGuide } from "@/components/PlateauGuide";
import { meta } from "@/lib/meta";
export const metadata = meta(
  "Prix d’une table à manger en noyer sur mesure au Maroc",
  "Comprenez le rôle des dimensions, du dessin du plateau et de la résine dans le prix. Comparez deux modèles et obtenez votre estimation hors livraison.",
  "/guides/prix-table-noyer/",
);
export default function Page() {
  return <PlateauGuide budget={true} />;
}
