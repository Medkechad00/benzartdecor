import Script from "next/script";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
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
  const list = await catalog(),
    hero = list.find((m) => m.slug === "rive-transparente") || list[0];
  return (
    <>
      <section className="hero wrap" data-enter>
        <div className="heroCopy">
          <div className="eyebrow">
            <span className="dash" /> Atelier de Marrakech
          </div>
          <h1>
            Des tables en noyer massif, <span>fabriquées à Marrakech</span>
          </h1>
          <p>
            Un plateau aux bords naturels, une ligne de résine fumée ou une rive
            transparente qui laisse entrer la lumière. Choisissez le dessin qui
            vous plaît. Nous adaptons la table aux dimensions de votre pièce.
          </p>
          <div className="heroActions">
            <Action href="/tables-a-manger/">Voir les tables à manger</Action>
            <a className="textlink" href="/tables-basses/">
              Voir les tables basses <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="heroFoot">
            <MapPin size={15} /> Marrakech, Maroc <span /> Fabrication à la
            commande
          </div>
        </div>
        {hero && (
          <a className="heroPhoto" href={modelPath(hero)}>
            <Picture photo={hero.config.images[0]} priority />
            <div className="heroTag">
              <div>
                <small>{categories[hero.category]}</small>
                <strong>{hero.name}</strong>
              </div>
              <span>
                <ArrowUpRight size={22} />
              </span>
            </div>
          </a>
        )}
      </section>
      <section id="collections" className="wrap section">
        <div className="sectionHead">
          <h2>Choisissez votre collection</h2>
          <ArrowDown size={24} />
        </div>
        <div className="duoGrid">
          {Object.entries(categories).map(([k, v]) => {
            const m =
              list.find((m) => m.category === k && m.id !== hero?.id) ||
              list.find((m) => m.category === k);
            return (
              <a key={k} className="collectionTile" href={"/" + k + "/"}>
                {m && (
                  <div className="cardPhoto">
                    <Picture photo={m.config.images[0]} />
                  </div>
                )}
                <div className="cardTitle">
                  <h3>{v}</h3>
                  <ArrowUpRight />
                </div>
                <p>
                  {k === "tables-basses"
                    ? "Une table ronde pour dégager le passage, un plateau long devant le canapé ou deux pièces à disposer librement. Découvrez les modèles photographiés et leurs options."
                    : "Commencez par le nombre de personnes que vous aimez réunir. Sur chaque modèle, vous pouvez préciser les dimensions et découvrir une première estimation."}
                </p>
              </a>
            );
          })}
        </div>
      </section>
      {hero && hero.config.images[1] && (
        <section className="feature wrap">
          <div className="featurePhoto" data-moment="picture-develops">
            <Script
              type="module"
              src="/motion/moments.js"
              strategy="lazyOnload"
            />
            <Picture photo={hero.config.images[1]} />
          </div>
          <div>
            <h2>Du plateau à votre pièce</h2>
            <p>
              Le dessin des veines et les contours du noyer varient d’une pièce
              à l’autre. Retrouvez ces détails sur nos photos de près.
            </p>
            <Action href="/atelier-et-commande/#matieres">
              Découvrir les matières
            </Action>
          </div>
        </section>
      )}
      <section className="wrap section atelierBlock">
        <div>
          <p className="eyebrow">
            <span className="dash" /> L’atelier
          </p>
          <h2>Dans notre atelier à Marrakech</h2>
          <p>
            Nous convenons avec vous de la forme, des dimensions et de la
            finition avant la fabrication. Vous recevez des nouvelles de votre
            table chaque semaine.
          </p>
          <a className="textlink" href="/atelier-et-commande/">
            Les étapes de commande <ArrowUpRight size={17} />
          </a>
        </div>
        <img
          src="/photos/atelier.webp"
          width="960"
          height="1280"
          loading="lazy"
          alt="Plateau de noyer en cours de fabrication à l’atelier"
        />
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
            "Commander à distance",
            "Nous fabriquons à Marrakech et livrons au Maroc comme à l’international. Vous pouvez commander depuis l’étranger pour une adresse au Maroc ou recevoir la table dans votre pays.",
            "Consulter les modalités de livraison",
            "/livraison/",
          ],
        ].map(([t, b, l, h]) => (
          <details key={t}>
            <summary>{t}</summary>
            <p>
              {b} <a href={h}>{l}</a>
            </p>
          </details>
        ))}
      </section>
      <div className="wrap">
        <ProjectBand />
      </div>
    </>
  );
}
