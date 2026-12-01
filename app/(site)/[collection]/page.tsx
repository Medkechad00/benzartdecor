import { notFound } from "next/navigation";
import { catalog } from "@/lib/db";

import { categories, dimensionGuides, categorySchema } from "@/lib/domain";
import { meta } from "@/lib/meta";
import { words } from "@/lib/words";
import {
  Crumbs,
  DiningModels,
  ModelCard,
  ProjectBand,
} from "@/components/Site";
export const revalidate = 60;
export function generateStaticParams() {
  return Object.keys(categories).map((collection) => ({ collection }));
}
type Props = { params: Promise<{ collection: string }> };
export async function generateMetadata({ params }: Props) {
  const k = categorySchema.safeParse((await params).collection);
  if (!k.success) return {};
  return meta(
    categories[k.data] + " en noyer massif sur mesure",
    k.data === "tables-basses"
      ? "Tables basses rondes, à bords libres ou en duo. Découvrez le noyer et la résine en détail, puis adaptez votre modèle aux dimensions du salon."
      : "Comparez nos tables à manger en noyer naturel ou en noyer et résine. Ouvrez un modèle pour choisir vos dimensions et consulter son estimation.",
    "/" + k.data + "/",
  );
}
export default async function Collection({ params }: Props) {
  const k = categorySchema.safeParse((await params).collection);
  if (!k.success) notFound();
  const dining = k.data === "tables-a-manger";
  const name = categories[k.data],
    list = (await catalog()).filter((m) => m.category === k.data);
  return (
    <div className={dining ? "wrap diningCollection" : "wrap"}>
      <Crumbs items={[[name]]} />

      <div className="pageIntro">
        <h1>
          {name} en noyer massif
          {k.data === "tables-a-manger" ? " sur mesure" : ""}
        </h1>
        <p>
          {k.data === "tables-basses"
            ? "Commencez par la forme qui convient à votre salon. Un plateau rond libère les angles devant le canapé. Deux tables indépendantes permettent de rapprocher la petite d’un fauteuil. Sur chaque fiche, retrouvez les photos, les dimensions personnalisables et l’estimation du modèle."
            : words.fr.collectionIntro}
        </p>
      </div>
      {dining ? (
        <DiningModels lang="fr" models={list} />
      ) : (
        <section>
          <div className="sectionHead">
            <h2>Les modèles</h2>
            <span>{list.length} réalisations</span>
          </div>
          <div className="modelGrid">
            {list.map((m) => (
              <ModelCard m={m} key={m.id} />
            ))}
          </div>
        </section>
      )}
      {!list.length && (
        <p>Les prochaines réalisations seront présentées ici.</p>
      )}
      <div className="noteBlock">
        <h2>
          {k.data === "tables-a-manger"
            ? "Combien de places autour de votre table ?"
            : "Trouver sa place devant le canapé"}
        </h2>
        <p>
          {k.data === "tables-a-manger"
            ? "La largeur des chaises et la position des pieds comptent autant que la longueur du plateau. Notre guide vous aide à préparer vos mesures."
            : "Mesurez l’espace entre les assises et le passage dont vous avez besoin autour de la table."}
        </p>
        <a className="textlink" href={dimensionGuides[k.data]}>
          {k.data === "tables-a-manger"
            ? "Choisir les dimensions de ma table"
            : "Consulter le guide des tables basses"}{" "}
          ↗
        </a>
      </div>
      <ProjectBand />
    </div>
  );
}
