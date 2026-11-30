import { redirect } from "next/navigation";
import { admin, Problem } from "@/lib/db";
import { Brand } from "@/components/Site";
import { Logout } from "@/components/AdminActions";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    await admin();
  } catch (e) {
    if (e instanceof Problem) redirect("/dashboard/connexion/");
    throw e;
  }
  return (
    <>
      <header className="mast">
        <div className="wrap">
          <Brand />
          <a href="/">Voir le site ↗</a>
        </div>
      </header>
      <div className="adminShell wrap">
        <nav className="side" aria-label="Espace atelier">
          <p className="eyebrow">Espace atelier</p>
          {[
            ["Vue d’ensemble", ""],
            ["Demandes", "demandes/"],
            ["Catalogue", "catalogue/"],
            ["Chez nos clients", "temoignages/"],
            ["Coordonnées", "reglages/"],
          ].map(([n, u]) => (
            <a key={n} href={"/dashboard/" + u}>
              {n}
            </a>
          ))}
          <Logout />
        </nav>
        <main id="contenu" className="adminContent">
          {children}
        </main>
      </div>
    </>
  );
}
