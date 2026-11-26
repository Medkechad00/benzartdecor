import Script from "next/script";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { catalog } from "@/lib/db";
import { meta } from "@/lib/meta";
import { modelPath, categories } from "@/lib/domain";
import { Picture, Action, ProjectBand } from "@/components/Site";
export const metadata = meta(
  "Tables en noyer sur mesure au Maroc",
  "Découvrez nos tables basses et tables à manger en noyer, avec ou sans résine époxy. Fabrication sur mesure à Marrakech et livraison partout au Maroc.",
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
            Tables en noyer <br />
            sur mesure
            <br />
            <span>au Maroc.</span>
          </h1>
          <p>
            Une table basse pour votre salon, une grande table pour réunir la
            famille. Nous travaillons le noyer aux dimensions de votre
            intérieur.
          </p>
          <div className="heroActions">
            <Action href="#collections">Voir les collections</Action>
            <a className="textlink" href="/atelier-et-commande/">
              Découvrir l’atelier <ArrowUpRight size={16} />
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
                    ? "Une ronde près du fauteuil ou un plateau devant le canapé."
                    : "Un plateau aux dimensions de vos grandes tablées."}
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
            <p className="eyebrow">La réalisation photographiée</p>
            <h2>Une pièce, de près</h2>
            <p>{hero.config.description}</p>
            <Action href={modelPath(hero)}>Voir {hero.name}</Action>
          </div>
        </section>
      )}
      <section className="wrap section atelierBlock">
        <div>
          <p className="eyebrow">
            <span className="dash" /> L’atelier
          </p>
          <h2>
            À Marrakech,
            <br />
            au fil du bois.
          </h2>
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
            "Parcourir les tables basses",
            "/tables-basses/",
          ],
          [
            "Comment se passe la livraison ?",
            "Comptez environ 4 à 5 semaines après réception de l’acompte.",
            "Livraison et montage",
            "/atelier-et-commande/#livraison",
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
