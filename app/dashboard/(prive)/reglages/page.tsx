import { staff } from "@/lib/dashboard";
import { Contacts } from "@/components/AdminActions";
import { Chevron, DeskTitle } from "@/components/dashboard/Workshop";
export default async function Page() {
  const { client } = await staff();
  const r = await client.from("site_settings").select("*").eq("id", 1).single();
  if (r.error) throw r.error;
  const management = await client.rpc("can_manage_staff");
  if (management.error) throw management.error;
  return (
    <>
      <DeskTitle title="Réglages" />
      {management.data && <a className="textlink" href="/dashboard/reglages/equipe/">Équipe — Inviter un admin</a>}
      <div className="deskSettingsGrid">
        <section className="atelierSection" aria-labelledby="coordonnees-atelier">
          <h2 id="coordonnees-atelier">Coordonnées de l’atelier</h2>
          <div className="atelierCard"><Contacts settings={r.data} /></div>
        </section>
        <section className="atelierSection" aria-labelledby="reglages-commande">
          <h2 id="reglages-commande">Commande et livraison</h2>
          <div className="atelierGroup"><ul className="deskRows"><li><a className="deskRow" href="/dashboard/reglages/commande/">
            <span className="deskRowMain"><strong>FAQ et conditions de commande</strong><span>Questions du site, délai, acompte et frais repris sur les devis</span></span><span /><Chevron />
          </a></li></ul></div>
        </section>
      </div>
    </>
  );
}
