import { staff } from "@/lib/dashboard";
import { categories, type Model } from "@/lib/domain";
export default async function Page() {
  const { client } = await staff(),
    r = await client
      .from("models")
      .select("*")
      .order("created_at", { ascending: false });
  if (r.error) throw r.error;
  return (
    <>
      <div className="sectionHead">
        <h1>Catalogue</h1>
        <a className="btn yellow" href="/dashboard/catalogue/nouveau/">
          Créer un modèle
        </a>
      </div>
      <div className="rows">
        {(r.data as Model[]).map((m) => (
          <div className="adminRow" key={m.id}>
            <div>
              <small>
                {categories[m.category]} ·{" "}
                {
                  {
                    publie: "Publié",
                    retire: "Retiré",
                    brouillon: "Brouillon",
                  }[m.status]
                }
              </small>
              <h3>{m.name}</h3>
            </div>
            <div>
              <a href={"/dashboard/catalogue/" + m.id + "/apercu/"}>Aperçu</a>{" "}
              <a href={"/dashboard/catalogue/" + m.id + "/"}>Modifier</a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
