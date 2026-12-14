import { WorkshopPage } from "@/components/WorkshopPage";
import { editorialPagesCopy } from "@/lib/editorial-pages-copy";
import { meta } from "@/lib/meta";
const copy = editorialPagesCopy.fr.workshop;
export const metadata = meta(copy.title, copy.meta, "/atelier-et-commande/");
export default function Page() {
  return <WorkshopPage lang="fr" />;
}
