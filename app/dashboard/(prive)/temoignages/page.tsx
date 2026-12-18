import { staff } from "@/lib/dashboard";
import { Chevron, DeskStatus, DeskTitle, EmptyDesk } from "@/components/dashboard/Workshop";
import { Plus } from "lucide-react";
import { WorkshopPhoto } from "@/components/dashboard/WorkshopPhoto";
export default async function Page() {
  const { client } = await staff();
  const { data, error } = await client
    .from("client_stories")
    .select("id,model_name,published,photos,original,consent")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (
    <>
      <DeskTitle title="Témoignages" action={<a className="btn yellow" href="/dashboard/temoignages/nouveau/">
          <Plus size={18} aria-hidden="true" /> Créer un brouillon
        </a>} />
      <div className="atelierGroup">
        {data.length ? <ul className="deskRows deskStoryRow">{data.map((s) => <li key={s.id}>
          <a className="deskRow" href={"/dashboard/temoignages/" + s.id + "/"}>
            <span className="deskStoryImage"><WorkshopPhoto lazy src={s.photos[0] && "/api/admin/temoignage-photo/?id=" + s.id + "&photo=" + s.photos[0]} /></span>
            <span className="deskRowMain"><strong dir="auto">{s.model_name || "Modèle à choisir"}</strong>{s.original && <span dir="auto" className="deskClamp">{s.original}</span>}</span>
            <span className="deskRowSide"><DeskStatus model status={s.published ? "publie" : "brouillon"} /><span className="atelierHint">{s.consent ? "Accord enregistré" : "Accord à confirmer"} · {s.photos.length}/3 photos</span></span>
            <Chevron />
          </a>
        </li>)}</ul> : <EmptyDesk large title="Aucun témoignage enregistré">Créez un brouillon pour préparer le premier récit.</EmptyDesk>}
      </div>
    </>
  );
}
