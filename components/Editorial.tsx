import { Crumbs, Action, CollectionLinks } from "./Site";
import { WhatsApp, ReturnGuide } from "./PublicClient";
import { InquiryForm } from "./InquiryForm";
import { settings } from "@/lib/db";
export const pages = {
  "projet-sur-mesure": [
    "Projet sur mesure",
    "Votre projet de table en noyer sur mesure",
    "Partez d’une photo, d’un croquis ou d’une idée pour présenter votre projet à notre atelier de Marrakech.",
    "Quelle table avez-vous en tête ?",
  ],
  "atelier-et-commande": [
    "L’atelier",
    "Atelier de tables en noyer à Marrakech",
    "Du devis PDF à la livraison au Maroc, retrouvez les étapes, les paiements et le délai estimé.",
    "De notre atelier à Marrakech jusqu’à chez vous",
  ],
  "guides/dimensions-table-a-manger": [
    "Guide des dimensions",
    "Quelle dimension choisir pour sa table à manger ?",
    "Mesurez votre pièce, vos chaises et le passage autour du plateau pour choisir les dimensions de votre table.",
    "Quelle dimension choisir pour sa table à manger ?",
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
export async function Editorial({ id }: { id: keyof typeof pages }) {
  const [short, , , title] = pages[id],
    s = await settings();
  const mail = <a href={"mailto:" + s.email}>{s.email}</a>;
  return (
    <div className="wrap">
      <Crumbs items={[[short]]} />
      <div className="pageIntro">
        <h1>{title}</h1>
      </div>
      <div className="editorial">
        {id === "projet-sur-mesure" ? (
          <div className="projectForm">
            <section>
              <h2>Votre inspiration</h2>
              <p>
                Une table aperçue dans un magazine, un croquis sur papier…
                Montrez-nous ce qui vous inspire.
              </p>
              <InquiryForm channel="inspiration" />
            </section>
            <aside>
              <h2>De votre idée au devis</h2>
              <p>
                Nous précisons ensemble le noyer, la finition et les dimensions.
                Votre devis PDF indique le prix de la table et les frais de
                livraison.
              </p>
              <a href="/atelier-et-commande/">Voir les étapes de commande</a>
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
        ) : id === "atelier-et-commande" ? (
          <article>
            <img
              className="articleImage"
              src="/photos/atelier.webp"
              width="960"
              height="1280"
              alt="Assemblage du plateau en noyer à l’atelier"
            />
            <p>
              Nous fabriquons des tables basses et des tables à manger en noyer,
              avec ou sans résine époxy. Les visites à Marrakech se font sur
              rendez-vous.
            </p>
            <h2>Le bois donne son dessin à la pièce</h2>
            <p>
              Sur un bord naturel, la courbe du plateau suit celle du bois. Sur
              une table rivière, cette courbe donne son tracé à la résine.
            </p>
            <h2>Recevoir et valider votre devis</h2>
            <p>
              Nous précisons ensemble les dimensions, la finition, le piètement
              et la destination. Mehdi Elmoudden, auto-entrepreneur sous le nom
              Benzart Decor, vous adresse le devis PDF sur WhatsApp. Il détaille
              le prix de la table, la livraison et le total. Un acompte de 50 %
              lance la fabrication après votre accord.
            </p>
            <h2>Suivre sa fabrication</h2>
            <p>
              Vous recevez des nouvelles de l’atelier chaque semaine. Les 50 %
              restants sont réglés avant la livraison.
            </p>
            <h2 id="livraison">Livraison et montage</h2>
            <p>
              Comptez environ 4 à 5 semaines entre la réception de l’acompte et
              l’arrivée de la table. À Marrakech, nous pouvons assurer le
              montage. Ailleurs au Maroc, nous vous guidons en ligne, ou vous
              pouvez faire appel à votre artisan.
            </p>
            <CollectionLinks />
            <Action href="/projet-sur-mesure/">
              Présenter une inspiration
            </Action>
          </article>
        ) : id === "guides/dimensions-table-basse" ? (
          <article>
            <h2>Dessinez le plateau devant le canapé</h2>
            <p>
              Avec du ruban de masquage, tracez la longueur et la largeur au sol.
              Pour une table ronde, découpez un gabarit en carton au diamètre
              envisagé. Asseyez-vous et vérifiez que le bord reste à portée de main.
            </p>
            <h2>Essayez le passage et la hauteur</h2>
            <p>
              Faites le tour du gabarit et levez-vous du canapé pour vérifier la
              place des jambes. Mesurez la hauteur de l’assise, puis posez un
              livre sur une pile de cartons à la hauteur de plateau souhaitée.
            </p>
            <ReturnGuide category="tables-basses" />
          </article>
        ) : id === "guides/dimensions-table-a-manger" ? (
          <article>
            <p>
              Essayez l’emplacement de la table chez vous avant de fixer sa
              longueur ou son diamètre.
            </p>
            <h2>Combien de personnes, et à quelle fréquence ?</h2>
            <p>
              Notez le nombre de personnes présentes chaque jour et lors des
              grands repas. Précisez si vous souhaitez installer quelqu’un à
              chaque extrémité.
            </p>
            <h2>Tracez le plateau à son emplacement</h2>
            <p>
              Marquez les quatre coins au sol avec du ruban de masquage. Placez
              vos chaises, asseyez-vous puis reculez-les. Demandez à quelqu’un
              de circuler derrière vous et essayez d’ouvrir le buffet.
            </p>
            <p>
              Pour une table ronde, marquez le centre et reportez la moitié du
              diamètre vers chaque côté. Communiquez le diamètre complet à
              l’atelier.
            </p>
            <h2>Comptez avec vos chaises</h2>
            <p>
              Mesurez leur largeur extérieure, accoudoirs compris. Vérifiez la
              place entre les pieds de la table. Le piètement change le nombre
              de places réellement disponibles.
            </p>
            <h2>Parlez-nous de votre pièce</h2>
            <WhatsApp
              phone={s.whatsapp}
              message="Bonjour, j’aimerais un conseil pour les dimensions de ma table."
            >
              Demander conseil sur WhatsApp
            </WhatsApp>
            <p>
              <ReturnGuide category="tables-a-manger" />
            </p>
          </article>
        ) : id === "contact" ? (
          <article>
            <h2>Une nouvelle table</h2>
            <p>
              Pour un modèle du catalogue, envoyez la demande depuis sa fiche.
              Si vous partez d’une photo ou d’un croquis,{" "}
              <a href="/projet-sur-mesure/">présentez votre projet</a>.
            </p>
            <h2>Un devis ou une commande en cours</h2>
            <p>
              Indiquez la référence de votre demande pour faciliter le suivi.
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
              Vercel Web Analytics selon votre choix. Les événements excluent
              les numéros, notes et photos.
            </p>
            <p>
              Version de revue. Les durées de conservation, les régions de
              traitement, les transferts et le statut de la démarche CNDP
              restent à confirmer avant publication.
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
              Benzart Decor. Adresse communiquée pour l’atelier sur rendez-vous
              : route de l’Ourika, km 10, Marrakech. Contact : {mail}.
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
              <a href="/confidentialite/">politique de confidentialité</a>.
            </p>
          </article>
        )}
      </div>
    </div>
  );
}
