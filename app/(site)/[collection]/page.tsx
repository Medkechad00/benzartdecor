import { notFound } from "next/navigation";
import { catalog } from "@/lib/db";
import { categories, categorySchema } from "@/lib/domain";
import { meta } from "@/lib/meta";
import { Crumbs, ModelCard, ProjectBand } from "@/components/Site";
export const revalidate = 60;
export function generateStaticParams() {
  return Object.keys(categories).map((collection) => ({ collection }));
}
type Props = { params: Promise<{ collection: string }> };
export async function generateMetadata({ params }: Props) {
  const k = categorySchema.safeParse((await params).collection);
  if (!k.success) return {};
  return meta(
    categories[k.data] + " en noyer sur mesure au Maroc",
    k.data === "tables-basses"
      ? "Découvrez nos tables basses rondes, rectangulaires et de forme libre en noyer. Adaptez votre modèle à votre salon."
      : "Découvrez les tables à manger en noyer de notre atelier. Choisissez une forme et adaptez ses dimensions.",
    "/" + k.data + "/",
  );
}
export default async function Collection({ params }: Props) {
  const k = categorySchema.safeParse((await params).collection);
  if (!k.success) notFound();
  const name = categories[k.data],
    list = (await catalog()).filter((m) => m.category === k.data);
  return (
    <div className="wrap">
      <Crumbs items={[[name]]} />
      <div className="pageIntro">
        <h1>{name} en noyer sur mesure</h1>
        <p>
          {k.data === "tables-basses"
            ? "Une petite ronde près d’un fauteuil, un plateau allongé devant le canapé ou deux pièces qui se répondent. Choisissez le modèle à adapter à votre salon."
            : "Pour vos repas de tous les jours ou les grandes tablées, choisissez la forme du plateau, puis précisez les dimensions selon vos chaises et vos habitudes."}
        </p>
      </div>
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
        {!list.length && (
          <p>Les prochaines réalisations seront présentées ici.</p>
        )}
      </section>
      {k.data === "tables-a-manger" && (
        <div className="noteBlock">
          <h2>Combien de personnes autour de la table ?</h2>
          <a className="textlink" href="/guides/dimensions-table-a-manger/">
            Consulter le guide des dimensions ↗
          </a>
        </div>
      )}
      <ProjectBand />
    </div>
  );
}
