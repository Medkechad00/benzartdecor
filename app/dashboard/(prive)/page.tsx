import { staff } from "@/lib/dashboard";
import { statuses, categories } from "@/lib/domain";
export default async function Page() {
  const { client } = await staff();
  const counts = await Promise.all(
    Object.keys(statuses).map(async (status) => {
      const r = await client
        .from("inquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", status);
      if (r.error) throw r.error;
      return r.count || 0;
    }),
  );
  const queue = await client
    .from("notification_outbox")
    .select("id", { count: "exact", head: true })
    .neq("state", "envoyee");
  if (queue.error) throw queue.error;
  const report = await client.rpc("activity_report", {
    p_after: new Date(Date.now() - 30 * 86400000).toISOString(),
  });
  if (report.error) throw report.error;
  return (
    <>
      <p className="eyebrow">Gestion de l’atelier</p>
      <h1>Vue d’ensemble</h1>
      <div className="metrics">
        {Object.entries(statuses).map(([key, label], i) => (
          <a key={key} href={"/dashboard/demandes/?statut=" + key}>
            <strong>{counts[i]}</strong>
            {label}
          </a>
        ))}
      </div>
      <section className="report">
        <h2>Demandes des 30 derniers jours</h2>
        {report.data.length ? (
          <div className="tableScroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Collection",
                    "Modèle",
                    "Langue",
                    "Source",
                    "Demandes",
                    "Devis envoyés",
                    "Acomptes",
                  ].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.data.map(
                  (v: {
                    category: string;
                    source: string;
                    model: string;
                    language: string;
                    requests: number;
                    quotes: number;
                    deposits: number;
                  }) => (
                    <tr
                      key={JSON.stringify([
                        v.category,
                        v.model,
                        v.language,
                        v.source,
                      ])}
                    >
                      <th>
                        {categories[v.category as keyof typeof categories] ||
                          "Sur mesure"}
                      </th>
                      <td>{v.model}</td>
                      <td>{v.language.toUpperCase()}</td>
                      <td>{v.source}</td>
                      <td>{v.requests}</td>
                      <td>{v.quotes}</td>
                      <td>{v.deposits}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Aucune demande sur la période.</p>
        )}
      </section>
      <section className="noteBlock">
        <h2>Notifications</h2>
        <p>{queue.count} alerte(s) en attente d’envoi.</p>
        <a className="textlink" href="/dashboard/demandes/">
          Consulter les demandes ↗
        </a>
      </section>
      <a className="btn yellow" href="/dashboard/catalogue/nouveau/">
        Créer un modèle ↗
      </a>
    </>
  );
}
