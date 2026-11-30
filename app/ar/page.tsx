import { HomePage } from "@/components/HomePage";
import { meta } from "@/lib/meta";
import t from "@/lib/home-copy.json";
export const metadata = meta(t.ar.title, t.ar.intro, "/ar/", undefined, "ar");
export const revalidate = 60;
export default function Page() {
  return <HomePage lang="ar" />;
}
