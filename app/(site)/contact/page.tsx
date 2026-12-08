import { ContactPage } from "@/components/PublicInformation";
import { meta } from "@/lib/meta";
import { paths } from "@/lib/languages";
import { publicPageCopy } from "@/lib/public-page-copy";

const copy = publicPageCopy.fr.contact;
export const metadata = meta(copy.title, copy.meta, paths.fr.contact);

export default function Page() {
  return <ContactPage />;
}
