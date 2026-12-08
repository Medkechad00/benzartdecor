import { staff } from "@/lib/dashboard";
import { DeskStatus, DeskTitle, EmptyDesk } from "@/components/dashboard/Workshop";
export default async function Page() {
  const { client } = await staff();
  const { data, error } = await client
    .from("client_stories")
    .select("id,model_name,published,photos,original,consent")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (
    <>
      <DeskTitle title="Chez nos clients" eyebrow="Témoignages" action={<a className="btn dark" href="/dashboard/temoignages/nouveau/">
          Créer un brouillon
        </a>} />
      {data.length ? (
        <div className="deskPanel deskStoryList">
          {data.map((s) => (
              <a
                className="adminRow"
                href={"/dashboard/temoignages/" + s.id + "/"}
                key={s.id}
              >
                <div><strong>{s.model_name || "Modèle à choisir"}</strong>
                {s.original && <p dir="auto">{s.original.slice(0, 120)}</p>}</div>
                <div><DeskStatus model status={s.published ? "publie" : "brouillon"} />
                  <p>{s.consent ? "Accord enregistré" : "Accord à confirmer"} · {s.photos.length}/3 photos</p>
                </div>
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
