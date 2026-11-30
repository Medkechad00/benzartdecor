import {
  paths,
  tablePath,
  translationReady,
  type Language,
} from "@/lib/languages";
import articles from "@/lib/article-copy.json";
import nav from "@/lib/nav-copy.json";
import { photoAlt, measurements, words } from "@/lib/words";
import { catalog } from "@/lib/db";
import { dimKey } from "@/lib/domain";
import { budgetPath, materialsPath } from "@/lib/editorial";
import { priceText } from "@/lib/words";
import { Crumbs, Picture } from "./Site";
export async function PlateauGuide({
  budget,
  lang = "fr",
}: {
  budget: boolean;
  lang?: Language;
}) {
  const all = (await catalog()).filter((m) => translationReady(m, lang));
  const copy =
    lang === "fr" ? null : articles[lang][budget ? "budget" : "material"];
  const p = paths[lang],
    t = nav[lang];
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
      {lang === "fr" ? (
        <Crumbs items={[[budget ? "Guide budget" : "Choix du plateau"]]} />
      ) : (
        <a className="crumb" href={p.guides}>
          {t.guides}
        </a>
      )}
      <div className="pageIntro">
        <h1>
          {copy
            ? copy[0]
            : budget
              ? "Quel budget prévoir pour une table à manger en noyer sur mesure au Maroc ?"
              : "Noyer naturel ou table rivière : quel plateau pour votre salle à manger ?"}
        </h1>
      </div>
      <section className="editorial">
        <article>
          <h2>
            {copy
              ? copy[1]
              : budget
                ? "Comparer deux tables de même taille"
                : "Comparer le dessin des rives"}
          </h2>
          <p>
            {copy
              ? copy[2]
              : budget
                ? "Gardez la même longueur, la même largeur et la même hauteur pour comparer deux finitions. Vous verrez ainsi ce qui change lorsque l’atelier travaille le bord du bois ou ajoute une partie en résine."
                : "Sur un plateau à bords naturels, le motif principal est celui du bois. Avec une rive transparente, la lumière traverse aussi les zones de résine. Comparez les vues d’ensemble, puis le détail de chaque rive."}
          </p>
          {budget && dims && (
            <p>
              {
                {
                  fr: "Format de comparaison",
                  en: "Comparison dimensions",
                  ar: "مقاسات المقارنة",
                }[lang]
              }{" "}
              · {measurements(dims, lang)}
            </p>
          )}
          <div className="duoGrid">
            {models.map((m, i) => (
              <a
                className="card"
                key={m.id}
                href={tablePath(m, lang) + (budget ? query : "")}
              >
                <div className="cardPhoto">
                  <Picture
                    photo={{ ...m.config.images[0], alt: photoAlt(m, 0, lang) }}
                  />
                </div>
                <h3>{m.name}</h3>
                {budget && pair?.[i] && (
                  <p>
                    {priceText(pair[i]!, lang)} · {words[lang].excluded}
                  </p>
                )}
                <span className="textlink">
                  {lang === "fr"
                    ? budget
                      ? "Estimer"
                      : "Voir"
                    : words[lang].view}{" "}
                  {m.name} ↗
                </span>
              </a>
            ))}
          </div>
          {copy ? (
            <>
              <h2>{copy[3]}</h2>
              <p>{copy[4]}</p>
              <a href={budget ? p.material : p.budget}>
                {budget ? t.material : t.budget}
              </a>
            </>
          ) : budget ? (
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
            <a href={p.collection}>{t.collection}</a> ·{" "}
            <a href={p.delivery}>{t.delivery}</a>
          </p>
        </article>
      </section>
    </div>
  );
}
