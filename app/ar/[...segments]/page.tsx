import {
  TranslatedPage,
  staticParams,
  translatedMeta,
  type Props,
} from "@/components/TranslatedPage";
export const revalidate = 60;
export function generateStaticParams() {
  return staticParams("ar");
}
export function generateMetadata(p: Props) {
  return translatedMeta("ar", p);
}
export default function Page(p: Props) {
  return <TranslatedPage lang="ar" props={p} />;
}
