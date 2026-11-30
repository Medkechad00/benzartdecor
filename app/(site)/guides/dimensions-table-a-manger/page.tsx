import { Editorial, pages } from "@/components/Editorial";
import { meta } from "@/lib/meta";
const id = "guides/dimensions-table-a-manger";

export async function generateMetadata() {
  return meta(pages[id][1], pages[id][2], "/" + id + "/");
}
export default function Page() {
  return <Editorial id={id} />;
}
