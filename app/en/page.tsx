import { HomePage } from "@/components/HomePage";
import { meta } from "@/lib/meta";
import t from "@/lib/home-copy.json";
export const metadata = meta(t.en.title, t.en.intro, "/en/", undefined, "en");
export const revalidate = 60;
export default function Page() {
  return <HomePage lang="en" />;
}
