import { Delivery } from "@/components/Delivery";
import { meta } from "@/lib/meta";
import { paths } from "@/lib/languages";
import { publicPageCopy } from "@/lib/public-page-copy";

const copy = publicPageCopy.fr.delivery;
export const metadata = meta(copy.title, copy.meta, paths.fr.delivery);

export default function Page() {
  return <Delivery />;
}
