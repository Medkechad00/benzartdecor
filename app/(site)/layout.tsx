import { Brand } from "@/components/Site";
import { Navigation, PublicMeasure } from "@/components/PublicClient";
import { settings } from "@/lib/db";
import { Document } from "@/components/Document";
export { metadata } from "@/components/Document";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await settings();
  return (
    <Document>
      <header className="mast">
        <div className="wrap">
          <Brand />
          <Navigation />
        </div>
      </header>
      <main id="contenu">{children}</main>
      <footer className="foot">
        <div className="wrap footgrid">
          <div>
            <Brand />
            <p>
              Tables en noyer fabriquées à Marrakech.
              <br />
              Livraison au Maroc et expédition internationale sur devis.
            </p>
          </div>
          <div>
            <a href="/guides/dimensions-table-a-manger/">
              Guide des dimensions
            </a>
            <a href="/livraison/">Livraison et commande à distance</a>
            <a href="/contact/">Contact</a>
          </div>
          <div>
            {s.instagram && <a href={s.instagram}>Instagram</a>}
            <a href="/confidentialite/">Confidentialité</a>
            <a href="/mentions-legales/">Mentions légales</a>
            <PublicMeasure />
          </div>
        </div>
      </footer>
    </Document>
  );
}
