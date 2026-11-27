import { Brand, CollectionLinks } from "@/components/Site";
export const metadata = { title: "Page introuvable", robots: { index: false } };
export default function Missing() {
  return (
    <main id="contenu" className="wrap errorPage">
      <Brand />
      <p className="eyebrow">404</p>
      <h1>Cette page est introuvable</h1>
      <p>Retrouvez nos modèles dans les collections.</p>
      <CollectionLinks />
      <a className="textlink" href="/">
        Retour à l’accueil
      </a>
    </main>
  );
}
