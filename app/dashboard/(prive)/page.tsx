import { staff, deskInquiries } from "@/lib/dashboard";
import { RequestList } from "@/components/dashboard/Workshop";
import { dueFollowUps } from "@/lib/atelier-workflow";
import { businessDay } from "@/lib/business-day";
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
  const due = await dueFollowUps(client, filters.responsable, filters.q).then(
    (data) => ({ data, error: false as const }),
    () => ({ data: null, error: true as const }),
  );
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
          <section className="atelierSection" aria-label="Relances dues">
            <h2>Relances dues</h2>
            <div className="atelierGroup">
              {due.error ? (
                <p className="atelierEmpty" role="alert">
                  Les relances n’ont pas pu être chargées.{" "}
                  <a href="">Réessayer</a>
                </p>
              ) : due.data.rows.length ? (
                <ul className="atelierDueList">
                  {due.data.rows.map((f) => {
                    const details = f.inquiries.project_details;
                    const name =
                      details &&
                      typeof details === "object" &&
                      !Array.isArray(details) &&
                      typeof details.display_name === "string"
                        ? details.display_name
                        : f.inquiries.phone;
                    return (
                      <li key={f.id}>
                        <a
                          href={
                            "/dashboard/demandes/" +
                            f.inquiries.reference +
                            "/#relance-" +
                            f.id
                          }
                        >
                          <strong dir="auto">
                            {name || f.inquiries.reference}
                          </strong>
                          <span className="atelierHint">
                            {f.inquiries.reference} · {f.assigned_name}
                          </span>
                          <span>
                            {f.due_on < businessDay()
                              ? "En retard depuis le "
                              : "Aujourd’hui · "}
                            {f.due_on}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="atelierEmpty">
                  Aucune relance due pour ces critères.
                </p>
              )}
            </div>
            {due.data?.more && (
              <p className="atelierHint">
                Les 50 relances les plus anciennes sont affichées.
              </p>
            )}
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
