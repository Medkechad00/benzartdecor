import { staff } from "@/lib/dashboard";
import { Contacts } from "@/components/AdminActions";
import { DeskTitle } from "@/components/dashboard/Workshop";
export default async function Page() {
  const { client } = await staff();
  const r = await client.from("site_settings").select("*").eq("id", 1).single();
  if (r.error) throw r.error;
  return (
    <>
      <DeskTitle eyebrow="Réglages" title="Coordonnées de l’atelier" action={
        <a className="btn light" href="/dashboard/reglages/commande/">FAQ et conditions de commande</a>
      } />
      <section className="deskPanel deskCaseSection narrow"><Contacts settings={r.data} /></section>
    </>
  );
}
