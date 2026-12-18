import { staff, deskInquiries } from "@/lib/dashboard";
import { RequestList } from "@/components/dashboard/Workshop";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { client, user } = await staff(),
    filters = await searchParams;
  const people = await client.rpc("atelier_staff");
  if (people.error) throw people.error;
  const inbox = await deskInquiries(client, {
    ...filters,
    statut: "nouvelle",
    canal: "whatsapp",
  });
  const current =
    people.data?.find((p) => p.user_id === user.id)?.display_name || "Atelier";
  return (
    <>
      <header className="deskHeading atelierBureauHead">
        <div>
          <h1>Bureau</h1>
          <span className="atelierHint">
            {new Intl.DateTimeFormat("fr-FR", {
              dateStyle: "full",
              timeZone: "Africa/Casablanca",
            }).format(new Date())}
          </span>
        </div>
        <a className="btn yellow" href="/dashboard/demandes/nouvelle/">
          ＋ Nouvelle demande WhatsApp
        </a>
        <form className="atelierToolbar">
          <label>
            <span className="deskScreenReader">
              Téléphone, nom ou référence
            </span>
            <input
              name="q"
              type="search"
              placeholder="Téléphone, nom ou référence"
              defaultValue={filters.q}
            />
          </label>
          <label>
            <span className="deskScreenReader">Responsable</span>
            <select name="responsable" defaultValue={filters.responsable || ""}>
              <option value="">Tous</option>
              {people.data?.map((p) => (
                <option key={p.user_id} value={p.user_id}>
                  {p.user_id === user.id ? "Moi · " : ""}
                  {p.display_name}
                </option>
              ))}
            </select>
          </label>
          <button className="btn light">Rechercher</button>
        </form>
      </header>
      <div className="atelierQueues">
        <div>
          <section className="atelierSection">
            <h2>
              Nouvelles demandes{" "}
              <small>
                {inbox.rows.length}
                {inbox.hasNext ? " +" : ""}
              </small>
            </h2>
            <div className="atelierGroup">
              {inbox.rows.length ? (
                <RequestList rows={inbox.rows} />
              ) : (
                <p className="atelierEmpty">
                  Aucune nouvelle demande pour ces critères.
                </p>
              )}
            </div>
            <a className="atelierHint" href="/dashboard/demandes/">
              Toutes les demandes et les dossiers historiques →
            </a>
          </section>
          <section className="atelierSection">
            <h2>Relances dues</h2>
            <div className="atelierCard atelierHint">
              La planification des relances n’est pas encore intégrée. Retrouvez
              les devis existants dans Demandes.
            </div>
          </section>
        </div>
        <div>
          <section className="atelierSection">
            <h2>Livraisons · 7 prochains jours</h2>
            <div className="atelierCard atelierHint">
              Le planning des commandes sera connecté dans une prochaine
              tranche.
            </div>
          </section>
          <section className="atelierSection">
            <h2>Soldes à encaisser</h2>
            <div className="atelierCard atelierHint">
              Les reçus et soldes ne sont pas encore intégrés. Aucun montant
              n’est déduit des statuts historiques.
            </div>
          </section>
        </div>
      </div>
      <p className="atelierHint">{current} · Espace privé</p>
    </>
  );
}
