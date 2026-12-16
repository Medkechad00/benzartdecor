import { staff } from "@/lib/dashboard";
import { DeskStatus, DeskTitle, EmptyDesk } from "@/components/dashboard/Workshop";
import { ArrowRight, Plus } from "lucide-react";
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
      {data.length ? (
        <div className="deskPanel deskStoryList">
          {data.map((s) => (
              <a
                className="adminRow"
                href={"/dashboard/temoignages/" + s.id + "/"}
                key={s.id}
              >
                <div className="deskStoryImage"><WorkshopPhoto lazy
                  src={s.photos[0] && "/api/admin/temoignage-photo/?id=" + s.id + "&photo=" + s.photos[0]} /></div>
                <div className="deskStoryExcerpt"><strong>{s.model_name || "Modèle à choisir"}</strong>
                  {s.original && <p dir="auto">{s.original.slice(0, 120)}{s.original.length > 120 ? "…" : ""}</p>}
                </div>
                <div className="deskStoryState"><DeskStatus model status={s.published ? "publie" : "brouillon"} />
                  <p>{s.consent ? "Accord enregistré" : "Accord à confirmer"} · {s.photos.length}/3 photos</p>
                </div>
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            ),
          )}
        </div>
      ) : (
        <EmptyDesk><strong>Aucun témoignage enregistré</strong><p>Créez un brouillon pour préparer le premier récit.</p></EmptyDesk>
      )}
    </>
  );
}
