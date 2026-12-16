import { staff } from "@/lib/dashboard";
import { Contacts } from "@/components/AdminActions";
import { DeskTitle } from "@/components/dashboard/Workshop";
import { ArrowRight, MessageCircleQuestionMark } from "lucide-react";
export default async function Page() {
  const { client } = await staff();
  const r = await client.from("site_settings").select("*").eq("id", 1).single();
  if (r.error) throw r.error;
  return (
    <>
      <DeskTitle title="Réglages" />
      <div className="deskSettingsGrid">
        <section className="deskPanel deskCaseSection" aria-labelledby="coordonnees-atelier">
          <h2 id="coordonnees-atelier">Coordonnées de l’atelier</h2>
          <Contacts settings={r.data} />
        </section>
        <section className="deskPanel deskCaseSection deskSettingsLink" aria-labelledby="reglages-commande">
          <MessageCircleQuestionMark size={24} aria-hidden="true" />
          <h2 id="reglages-commande">Commande et livraison</h2>
          <p>Gérez les questions du site et les conditions reprises sur les devis.</p>
          <a className="btn light" href="/dashboard/reglages/commande/">FAQ et conditions de commande <ArrowRight size={17} aria-hidden="true" /></a>
        </section>
      </div>
    </>
  );
}
