import { PolicyPage } from "@/components/PublicInformation";
import { meta } from "@/lib/meta";
import { paths } from "@/lib/languages";
import { legalCopy } from "@/lib/legal-copy";

export const metadata = meta(
  legalCopy.fr.privacy.title,
  legalCopy.fr.privacy.meta,
  paths.fr.privacy,
);

export default function Page() {
  return <PolicyPage id="privacy" />;
}
