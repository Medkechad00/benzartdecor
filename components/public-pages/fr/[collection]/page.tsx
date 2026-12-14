import { notFound } from "next/navigation";
import { categories, categorySchema } from "@/lib/domain";
import { collectionId } from "@/lib/languages";
import { meta } from "@/lib/meta";
import { CollectionPage } from "@/components/CollectionPage";

export const revalidate = 60;
export function generateStaticParams() {
  return Object.keys(categories).map((collection) => ({ collection }));
}
type Props = { params: Promise<{ collection: string }> };

export async function generateMetadata({ params }: Props) {
  const category = categorySchema.safeParse((await params).collection);
  if (!category.success) return {};
  return meta(
    categories[category.data] + " en noyer massif sur mesure",
    category.data === "tables-basses"
      ? "Explorez nos tables basses en noyer faites à Marrakech. Comparez les plateaux et choisissez les dimensions qui laissent le passage devant votre canapé."
      : "Explorez nos tables à manger en noyer faites à Marrakech. Comparez les plateaux et les piètements, puis essayez vos dimensions sur une fiche.",
    "/" + category.data + "/",
  );
}

export default async function Collection({ params }: Props) {
  const category = categorySchema.safeParse((await params).collection);
  if (!category.success) notFound();
  return <CollectionPage id={collectionId(category.data)} />;
}
