import { staff } from "@/lib/dashboard";
import { NewWhatsAppCase } from "@/components/dashboard/NewWhatsAppCase";
export default async function Page() {
  const { client, user } = await staff();
  const people = await client.rpc("atelier_staff");
  if (people.error) throw people.error;
  return <NewWhatsAppCase staff={people.data || []} current={user.id} />;
}
