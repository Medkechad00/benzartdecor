import { Brand } from "@/components/Site";
import { Navigation, PublicMeasure } from "@/components/PublicClient";
import { settings } from "@/lib/db";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await settings();
  return (
    <>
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
              Livraison partout au Maroc.
            </p>
          </div>
          <div>
            <a href="/guides/dimensions-table-a-manger/">
              Guide des dimensions
            </a>
            <a href="/atelier-et-commande/#livraison">Livraison et montage</a>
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
    </>
  );
}
