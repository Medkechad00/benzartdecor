import { staff } from "@/lib/dashboard";
import { Contacts } from "@/components/AdminActions";
export default async function Page() {
  const { client } = await staff();
  const r = await client.from("site_settings").select("*").eq("id", 1).single();
  if (r.error) throw r.error;
  return (
    <>
      <h1>Coordonnées de l’atelier</h1>
      <Contacts settings={r.data} />
    </>
  );
}
