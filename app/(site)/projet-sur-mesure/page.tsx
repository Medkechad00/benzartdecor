import { CustomProject } from "@/components/CustomProject";
import { meta } from "@/lib/meta";
import { paths } from "@/lib/languages";
import { projectCopy } from "@/lib/public-request-copy";

export const metadata = meta(projectCopy.fr.title, projectCopy.fr.meta, paths.fr.project);

export default function Page() {
  return <CustomProject />;
}
