import { catalog } from "@/lib/db";
import { dimKey, dimText, modelPath } from "@/lib/domain";
import { budgetPath, materialsPath } from "@/lib/editorial";
import { priceText } from "@/lib/words";
import { Crumbs, Picture } from "./Site";
export async function PlateauGuide({ budget }: { budget: boolean }) {
  const all = await catalog();
  const models = ["bords-naturels", "rive-transparente"].flatMap((slug) =>
    all.filter((m) => m.category === "tables-a-manger" && m.slug === slug),
  );
  const [a, b] = models;
  const pair =
    a &&
    b &&
    a.config.prices
      .filter((p) => !p.demo && p.finish === a.config.finish)
      .map(
        (p) =>
          [
            p,
            b.config.prices.find(
              (q) =>
                !q.demo &&
                q.finish === b.config.finish &&
                dimKey(q.dims) === dimKey(p.dims),
            ),
          ] as const,
      )
      .find((pair) => pair[1]);
  const dims = a && b ? pair?.[0].dims || a.config.reference : undefined;
  const query = dims
    ? "?" +
      new URLSearchParams({
        format: "compare",
        ...Object.fromEntries(
          Object.entries(dims).map(([k, v]) => [k, String(v)]),
        ),
      }).toString()
    : "";
  return (
    <div className="wrap">
      <Crumbs items={[[budget ? "Guide budget" : "Choix du plateau"]]} />
      <div className="pageIntro">
        <h1>
          {budget
            ? "Quel budget prévoir pour une table à manger en noyer sur mesure au Maroc ?"
            : "Noyer naturel ou table rivière : quel plateau pour votre salle à manger ?"}
        </h1>
      </div>
      <section className="editorial">
        <article>
          <h2>
            {budget
              ? "Comparer deux tables de même taille"
              : "Comparer le dessin des rives"}
          </h2>
          <p>
            {budget
              ? "Gardez la même longueur, la même largeur et la même hauteur pour comparer deux finitions. Vous verrez ainsi ce qui change lorsque l’atelier travaille le bord du bois ou ajoute une partie en résine."
              : "Sur un plateau à bords naturels, le motif principal est celui du bois. Avec une rive transparente, la lumière traverse aussi les zones de résine. Comparez les vues d’ensemble, puis le détail de chaque rive."}
          </p>
          {budget && dims && <p>Format de comparaison · {dimText(dims)}</p>}
          <div className="duoGrid">
            {models.map((m, i) => (
              <a
                className="card"
                key={m.id}
                href={modelPath(m) + (budget ? query : "")}
              >
                <div className="cardPhoto">
                  <Picture photo={m.config.images[0]} />
                </div>
                <h3>{m.name}</h3>
                {budget && pair?.[i] && (
                  <p>{priceText(pair[i]!, "fr")} · hors livraison</p>
                )}
                <span className="textlink">
                  {budget ? "Estimer" : "Voir"} {m.name} ↗
                </span>
              </a>
            ))}
          </div>
          {budget ? (
            <>
              <h2>Ce qui fait varier le devis</h2>
              <p>
                Le format du plateau, la complexité du dessin et le type de
                résine influencent le travail à prévoir. Sur chaque fiche,
                sélectionnez vos dimensions pour consulter l’estimation
                correspondante.
              </p>
              <h2>Ce que comprend votre estimation</h2>
              <p>
                La fourchette affichée concerne la table, hors livraison. Nous
                précisons le transport après avoir convenu de la destination.
                Vous recevez le détail dans votre devis PDF.
              </p>
              <a href={materialsPath}>Comparer les plateaux</a>
            </>
          ) : (
            <a href={budgetPath}>Consulter le guide budget</a>
          )}
          <p>
            <a href="/tables-a-manger/">Voir les tables à manger</a> ·{" "}
            <a href="/livraison/">Consulter les modalités de livraison</a>
          </p>
        </article>
      </section>
    </div>
  );
}
