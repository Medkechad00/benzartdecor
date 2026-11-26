import { Editorial, pages } from "@/components/Editorial";
import { meta } from "@/lib/meta";
const id = "atelier-et-commande";
export const metadata = meta(pages[id][1], pages[id][2], "/" + id + "/");
export default function Page() {
  return <Editorial id={id} />;
}
