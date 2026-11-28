import Script from "next/script";
import { ArrowUpRight } from "lucide-react";
import { catalog } from "@/lib/db";
import { meta } from "@/lib/meta";
import { modelPath, categories } from "@/lib/domain";
import { Picture, Action, ProjectBand } from "@/components/Site";

export const metadata = meta(
  "Tables en noyer massif sur mesure au Maroc",
  "Découvrez nos tables à manger et tables basses en noyer massif, fabriquées à Marrakech. Choisissez un modèle et estimez votre projet sur mesure.",
  "/",
);
export const revalidate = 60;

export default async function Home() {
  const models = await catalog();
  const dining = models.filter((m) => m.category === "tables-a-manger");
  const coffee = models.filter((m) => m.category === "tables-basses");
  const rive = dining.find((m) => m.slug === "rive-transparente");
  const hero = rive ?? dining[0] ?? coffee[0];
  const diningModel = rive ?? dining[0];
  const overview = diningModel?.config.images.find((photo) =>
    photo.path === "rive-face.webp" || /chaises|vue d’ensemble|vue de face/i.test(photo.alt)
  ) ?? diningModel?.config.images[0];
  const round = coffee.find((m) => m.slug === "ronde-fumee") ?? coffee.find((m) => m.config.shape === "ronde");
  // Un détail éditorial doit rester rattaché à une vue du catalogue publié.
  const details = models.flatMap((model) =>
    model.config.images
      .filter((photo) => photo.path === "rive-detail.webp" || /détail|gros plan/i.test(photo.alt))
      .map((photo) => ({ model, photo }))
  );
  const detail = details.find(({ photo }) => photo.path === "rive-detail.webp") ?? details[0];
  const collections = [
    {
      category: "tables-a-manger",
      photo: overview,
      copy: "Partez de vos chaises et du nombre de convives pour choisir les dimensions du plateau.",
    },
    {
      category: "tables-basses",
      photo: (round ?? coffee[0])?.config.images[0],
      copy: "Choisissez le format du plateau selon la place disponible devant votre canapé.",
    },
  ] as const;

  return (
    <>
      <section className="hero wrap" data-enter>
        <div className="heroCopy">
          <p className="eyebrow">Atelier de Marrakech</p>
          <h1>Tables en noyer massif sur mesure</h1>
        </div>
        {hero && (
          <a className="heroPhoto" href={modelPath(hero)} aria-label={`Voir le modèle ${hero.name}`}>
            <Picture photo={hero.config.images[0]} priority sizes="(max-width: 760px) 100vw, 60vw" />
            <span className="heroTag">{hero.name} <ArrowUpRight size={18} /></span>
          </a>
        )}
        <div className="heroActions">
          <Action href="/tables-a-manger/">Voir les tables à manger</Action>
          <a className="textlink" href="/tables-basses/">Voir les tables basses <ArrowUpRight size={16} /></a>
        </div>
        <p className="heroIntro">
          Un bord naturel, une rive en résine, un dessin du bois qui vous plaît.
          Choisissez votre plateau et adaptez ses dimensions à votre pièce.
        </p>
      </section>

      <section id="collections" className="wrap section homeCollections">
        <h2>Choisissez votre collection</h2>
        <div className="duoGrid">
          {collections.map(({ category, photo, copy }) => (
            <a key={category} className="collectionTile" href={`/${category}/`}>
              {photo && <div className="cardPhoto"><Picture photo={photo} /></div>}
              <div className="cardTitle">
                <h3>{categories[category]}</h3>
                <ArrowUpRight size={24} />
              </div>
              <p>{copy}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="workshop">
        <div className="wrap">
          <h2>Du plateau brut à la table finie</h2>
          <div className="workshopPhotos">
            <figure>
              <div className="workshopPhoto">
                <img src="/photos/atelier.webp" width="960" height="1280" loading="lazy"
                  alt="Deux pièces de noyer brut posées côte à côte dans un cadre à l’atelier" />
              </div>
              <figcaption>À l’atelier, l’espace entre les deux pièces suit les bords naturels du noyer.</figcaption>
            </figure>
            {detail && (
              <figure>
                <div className="workshopPhoto" data-moment="picture-develops">
                  <Script type="module" src="/motion/moments.js" strategy="lazyOnload" />
                  <Picture photo={detail.photo} />
                </div>
                <figcaption>
                  {detail.photo.path === "rive-detail.webp"
                    ? `Sur ${detail.model.name}, la résine laisse voir la courbe du bois jusqu’au bord du plateau.`
                    : detail.model.name + " · " + detail.photo.alt}
                </figcaption>
              </figure>
            )}
          </div>
          <div className="inlineLinks workshopLinks">
            <a className="textlink" href="/atelier-et-commande/#matieres">Découvrir les matières <ArrowUpRight size={16} /></a>
            <a className="textlink" href="/atelier-et-commande/">Découvrir l’atelier <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <section className="wrap section faq">
        <h2>Avant de choisir</h2>
        {[
          [
            "Quelles dimensions prévoir ?",
            "Tenez compte de vos chaises et de l’espace nécessaire pour circuler.",
            "Consulter le guide",
            "/guides/dimensions-table-a-manger/",
          ],
          [
            "Quel budget prévoir ?",
            "La fiche présente une estimation hors livraison. Le devis PDF précise le prix de la table et les frais de livraison.",
            "Consulter le guide budget",
            "/guides/prix-table-noyer/",
          ],
          [
            "Puis-je commander depuis l’étranger ?",
            "Oui. Pour une adresse au Maroc, nous organisons la livraison avec vous et la personne qui reçoit la table. Pour toute expédition internationale, nous confirmons le coût et le délai du transport sur devis, quelle que soit la destination.",
            "Consulter les modalités de livraison",
            "/livraison/",
          ],
        ].map(([question, answer, label, href]) => (
          <details key={href} open={href === "/livraison/"}>
            <summary>{question}</summary>
            <p>{answer} <a href={href}>{label}</a></p>
          </details>
        ))}
      </section>
      <div className="wrap">
        <ProjectBand linkToCollections />
      </div>
    </>
  );
}
