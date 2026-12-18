import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { StaffInvitations } from "@/components/StaffInvitations";
import { DeskTitle } from "@/components/dashboard/Workshop";
const labels: Record<string, string> = { sending: "Envoi en cours", sent: "Envoyée", delivery_failed: "Échec d’envoi", password_set: "Double authentification à terminer", accepted: "Accès activé" };
export default async function Page() {
  const { client } = await staff();
  const allowed = await client.rpc("can_manage_staff");
  if (allowed.error) throw allowed.error;
  if (!allowed.data) notFound();
  const r = await client.from("staff_invitations").select("id,email,display_name,state,expires_at").order("created_at", { ascending: false });
  if (r.error) throw r.error;
  return <><DeskTitle title="Équipe" /><a className="textlink" href="/dashboard/reglages/">Revenir aux réglages</a><div className="deskSettingsGrid">
    <section className="atelierSection"><h2>Inviter un admin</h2><div className="atelierCard"><StaffInvitations /></div></section>
    <section className="atelierSection"><h2>Invitations</h2><div className="atelierCard stack">{!r.data.length && <p>Aucune invitation enregistrée.</p>}{r.data.map(i => <article key={i.id}><strong dir="auto">{i.display_name}</strong><p dir="auto">{i.email}</p><p>{i.state !== "accepted" && new Date(i.expires_at).getTime() < Date.now() ? "Expirée" : labels[i.state]}</p></article>)}</div></section>
  </div></>;
}
