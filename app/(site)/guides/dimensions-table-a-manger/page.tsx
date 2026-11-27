import { Editorial, pages } from "@/components/Editorial";
import { meta } from "@/lib/meta";
const id = "guides/dimensions-table-a-manger";
import { catalog } from "@/lib/db";
import { isPilot } from "@/lib/languages";
export async function generateMetadata() {
  return meta(
    pages[id][1],
    pages[id][2],
    "/" + id + "/",
    (await catalog()).some(isPilot) ? "guide" : undefined,
  );
}
export default function Page() {
  return <Editorial id={id} />;
}
