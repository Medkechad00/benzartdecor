import { notFound } from "next/navigation";
import { catalog } from "@/lib/db";
import { modelPath } from "@/lib/domain";
import { meta } from "@/lib/meta";
import { modelLinks } from "@/lib/languages";

import { modelCopy } from "@/lib/editorial";
import { ProductPage } from "@/components/ProductPage";
type Props = { params: Promise<{ collection: string; slug: string }> };
export const revalidate = 60;
export async function generateStaticParams() {
  return (await catalog()).map((m) => ({
    collection: m.category,
    slug: m.slug,
  }));
}
async function read(props: Props) {
  const p = await props.params;
  const all = await catalog();
  const m = all.find((m) => m.category === p.collection && m.slug === p.slug);
  if (!m) notFound();
  return { m, all };
}
export async function generateMetadata(props: Props) {
  const { m } = await read(props);
  const copy = modelCopy[m.slug];
  return meta(
    m.config.title ||
      copy?.title ||
      ((m.category === "tables-basses" ? "Table basse " : "Table à manger ") +
        m.name),
    copy?.meta || m.config.description.slice(0, 165),
    modelPath(m),
    modelLinks(m),
  );
}
export default async function ModelPage(props: Props) {
  const { m, all } = await read(props);
  return <ProductPage model={m} models={all} />;
}
