import { PublicLink } from "./PublicLink";
import { WorkshopPage } from "./WorkshopPage";
import { Crumbs, CollectionLinks } from "./Site";
import { WhatsApp } from "./PublicClient";
import { InquiryForm } from "./InquiryForm";
import { settings } from "@/lib/db";
export const pages = {
  "projet-sur-mesure": [
    "Projet sur mesure",
    "Commander une table sur mesure à Marrakech",
    "Partez d’une photo, d’un croquis ou d’une idée pour présenter votre projet à notre atelier de Marrakech.",
    "Une table aux dimensions de votre pièce",
  ],
  "atelier-et-commande": [
    "L’atelier",
    "Atelier de tables en noyer à Marrakech",
    "Du devis PDF à la livraison au Maroc, retrouvez les étapes, les paiements et le délai estimé.",
    "Dans notre atelier à Marrakech",
  ],
  "guides/dimensions-table-a-manger": [
    "Guide des dimensions",
    "Quelle longueur de table pour 6 à 8 personnes ?",
    "Mesurez votre pièce, vos chaises et le passage autour du plateau pour choisir les dimensions de votre table.",
    "Quelle longueur de table pour 6 à 8 personnes ?",
  ],
  "guides/dimensions-table-basse": [
    "Dimensions d’une table basse",
    "Quelles dimensions pour une table basse devant son canapé ?",
    "Délimitez le plateau dans votre salon et comparez sa hauteur à celle du canapé pour choisir le format de votre table basse.",
    "Quelles dimensions pour votre table basse ?",
  ],
  contact: [
    "Contact",
    "Contacter Benzart Decor pour une table ou un devis",
    "Contactez l’atelier sur WhatsApp pour une table, un devis ou une commande en cours.",
    "Comment pouvons-nous vous aider ?",
  ],
  confidentialite: [
    "Confidentialité",
    "Confidentialité et données personnelles",
    "Comment Benzart Decor utilise les informations communiquées pour préparer un devis et suivre votre commande.",
    "Confidentialité et données personnelles",
  ],
  "mentions-legales": [
    "Mentions légales",
    "Mentions légales",
    "Informations sur l’éditeur, l’hébergement et les contacts de Benzart Decor.",
    "Mentions légales",
  ],
};
async function LegacyEditorial({ id }: { id: keyof typeof pages }) {
  const [short, , , title] = pages[id], s = await settings();
  const mail = <PublicLink href={"mailto:" + s.email}>{s.email}</PublicLink>;
  const content = (
    <>
      {id === "projet-sur-mesure" ? (
        <div className="projectForm">
          <section>
            <h2>Partir d’une idée</h2>
            <p>
              Envoyez une photo d’inspiration si vous en avez une et indiquez
              les dimensions que vous avez en tête. Nous vous recontactons pour
              préciser le plateau, la finition et le piètement.
            </p>
            <InquiryForm channel="inspiration" phone={s.whatsapp} />
          </section>
          <aside>
            <h2>Partir d’un modèle</h2>
            <p>
              Ouvrez sa fiche, ajustez les dimensions et consultez l’estimation.
              Votre demande reprend les mesures choisies.
            </p>
            <CollectionLinks />
            <h2>Du premier échange à la livraison</h2>
            <p>
              Nous précisons ensemble le noyer, la finition et les dimensions.
              Votre devis PDF indique le prix de la table et les frais de
              livraison.
            </p>
            <PublicLink href="/atelier-et-commande/">Voir les étapes de commande</PublicLink>
            <h3>Vous préférez en parler sans photo ?</h3>
            <WhatsApp
              phone={s.whatsapp}
              message="Bonjour, je souhaite discuter d’un projet de table sur mesure."
            >
              Discuter sur WhatsApp
            </WhatsApp>
            <CollectionLinks />
          </aside>
        </div>
      ) : id === "contact" ? (
        <article>
          <h2>Une nouvelle table</h2>
          <p>
            Une question sur une table ou un devis ? Écrivez-nous à {mail} ou
            sur WhatsApp. Si vous avez déjà choisi un modèle, vous pouvez nous
            transmettre ses dimensions depuis sa fiche. Si vous partez d’une
            photo ou d’un croquis,{" "}
            <PublicLink href="/projet-sur-mesure/">présentez votre projet</PublicLink>.
          </p>
          <h2>Un devis ou une commande en cours</h2>
          <p>
            Pour une question sur votre commande, contactez-nous avec la
            référence de votre devis.
          </p>
          <WhatsApp
            phone={s.whatsapp}
            message="Bonjour, je vous contacte pour le suivi de mon devis ou de ma commande. Ma référence est […]"
          >
            Écrire au sujet de ma commande
          </WhatsApp>
          <h2>Une question générale</h2>
          <p>
            Pour une question sur le bois, le délai ou la livraison, écrivez à{" "}
            {mail}.
          </p>
          <WhatsApp
            phone={s.whatsapp}
            message="Bonjour, j’ai une question pour l’atelier Benzart Decor."
          >
            Contacter l’atelier sur WhatsApp
          </WhatsApp>
        </article>
      ) : id === "confidentialite" ? (
        <article>
          <h2>Qui traite vos données ?</h2>
          <p>
            Mehdi Elmoudden, auto-entrepreneur exerçant sous le nom commercial
            Benzart Decor, est joignable à {mail}.
          </p>
          <h2>Vos demandes et commandes</h2>
          <p>
            Mohamed et Mehdi utilisent votre numéro WhatsApp, vos choix, vos
            précisions et les photos que vous transmettez pour préparer votre
            devis et organiser votre commande. Les photos d’inspiration sont
            privées. L’alerte par e-mail contient la référence et un lien vers
            l’espace privé.
          </p>
          <h2>Mesure et conservation</h2>
          <p>
            La mesure d’audience, lorsqu’elle est activée, fait appel à GA4 et
            Vercel Web Analytics selon votre choix. Les événements excluent les
            numéros, notes et photos.
          </p>
          <p>
            Version de revue. Les durées de conservation, les régions de
            traitement, les transferts et le statut de la démarche CNDP restent
            à confirmer avant publication.
          </p>
          <h2>Exercer vos droits</h2>
          <p>
            Pour demander l’accès, la rectification ou exercer votre droit
            d’opposition dans les conditions applicables, écrivez à {mail}.
          </p>
        </article>
      ) : (
        <article>
          <h2>Édition</h2>
          <p>
            Mehdi Elmoudden, auto-entrepreneur, exerce sous le nom commercial
            Benzart Decor. Adresse communiquée pour l’atelier sur rendez-vous :
            route de l’Ourika, km 10, Marrakech. Contact : {mail}.
          </p>
          <h2>Publication et hébergement</h2>
          <p>
            Version locale de revue. Les identifiants professionnels, le
            responsable de publication, l’adresse légale et les coordonnées de
            l’hébergeur sont à valider avant le lancement.
          </p>
          <h2>Photographies et contenus</h2>
          <p>
            Pour toute réutilisation, contactez {mail}. Consultez notre{" "}
            <PublicLink href="/confidentialite/">politique de confidentialité</PublicLink>.
          </p>
        </article>
      )}
    </>
  );
  return (
    <div className="wrap">
      <Crumbs items={[[short]]} />
      <div className="pageIntro"><h1>{title}</h1></div>
      <div className="editorial">{content}</div>
    </div>
  );
}


export function Editorial({ id }: { id: keyof typeof pages }) {
  if (id === "atelier-et-commande") return <WorkshopPage lang="fr" />;
  return <LegacyEditorial id={id} />;
}
