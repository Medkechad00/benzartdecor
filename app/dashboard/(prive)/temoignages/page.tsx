import { staff } from "@/lib/dashboard";
import type { Story } from "@/lib/client-stories";
export default async function Page() {
  const { client } = await staff();
  const { data, error } = await client
    .from("client_stories")
    .select("id,model_name,published,photos,original")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (
    <>
      <div className="sectionHead">
        <h1>Chez nos clients</h1>
        <a className="btn dark" href="/dashboard/temoignages/nouveau/">
          Créer un brouillon
        </a>
      </div>
      {data.length ? (
        <div className="rows">
          {data.map(
            (
              s: Pick<
                Story,
                "id" | "model_name" | "published" | "photos" | "original"
              >,
            ) => (
              <a
                className="adminRow"
                href={"/dashboard/temoignages/" + s.id + "/"}
                key={s.id}
              >
                <strong>{s.model_name || "Modèle à choisir"}</strong>
                <span>
                  {s.published ? "Publié" : "Brouillon"} · {s.photos.length}/3
                </span>
                {s.original && <p>{s.original.slice(0, 120)}</p>}
              </a>
            ),
          )}
        </div>
      ) : (
        <p>Aucun témoignage enregistré.</p>
      )}
    </>
  );
}
