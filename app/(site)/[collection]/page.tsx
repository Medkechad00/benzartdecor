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
      ? "Tables basses rondes, à bords libres ou en duo. Découvrez le noyer et la résine en détail, puis adaptez votre modèle aux dimensions du salon."
      : "Comparez nos tables à manger en noyer naturel ou en noyer et résine. Ouvrez un modèle pour choisir vos dimensions et consulter son estimation.",
    "/" + category.data + "/",
  );
}

export default async function Collection({ params }: Props) {
  const category = categorySchema.safeParse((await params).collection);
  if (!category.success) notFound();
  return <CollectionPage id={collectionId(category.data)} />;
}
