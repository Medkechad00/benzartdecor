import {
  TranslatedPage,
  staticParams,
  translatedMeta,
  type Props,
} from "@/components/TranslatedPage";
export const revalidate = 60;
export function generateStaticParams() {
  return staticParams("en");
}
export function generateMetadata(p: Props) {
  return translatedMeta("en", p);
}
export default function Page(p: Props) {
  return <TranslatedPage lang="en" props={p} />;
}
