import { PolicyPage } from "@/components/PublicInformation";
import { meta } from "@/lib/meta";
import { paths } from "@/lib/languages";
import { legalCopy } from "@/lib/legal-copy";

export const metadata = meta(
  legalCopy.fr.legal.title,
  legalCopy.fr.legal.meta,
  paths.fr.legal,
);

export default function Page() {
  return <PolicyPage id="legal" />;
}
