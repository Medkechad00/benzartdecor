import { staff, date } from "@/lib/dashboard";
import { statuses } from "@/lib/domain";
import { PhoneSearch } from "@/components/PhoneSearch";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { client } = await staff(),
    q = await searchParams;
  let query = client
    .from("inquiries")
    .select("id,reference,status,phone,created_at,source,snapshot,channel")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(26);
  if (q.statut && Object.hasOwn(statuses, q.statut))
    query = query.eq("status", q.statut);
  if (
    q.source &&
    ["google", "instagram", "direct", "autre", "inconnue"].includes(q.source)
  )
    query = query.eq("source", q.source);
  if (
    q.apres &&
    q.id &&
    /^[\dT:.+Z-]+$/.test(q.apres) &&
    /^[\da-f-]{36}$/.test(q.id)
  )
    query = query.or(
      "created_at.lt." +
        q.apres +
        ",and(created_at.eq." +
        q.apres +
        ",id.lt." +
        q.id +
        ")",
    );
  const r = await query;
  if (r.error) throw r.error;
  const rows = r.data.slice(0, 25),
    last = rows.at(-1);
  return (
    <>
      <h1>Demandes</h1>
      <form className="filters">
        <label>
          Statut
          <select name="statut" defaultValue={q.statut}>
            <option value="">Tous les statuts</option>
            {Object.entries(statuses).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Source
          <select name="source" defaultValue={q.source}>
            <option value="">Toutes</option>
            {["google", "instagram", "direct", "autre", "inconnue"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button className="btn dark">Rechercher</button>
      </form>
      <div className="rows">
        {rows.map((x) => (
          <a
            className="adminRow"
            href={"/dashboard/demandes/" + x.reference + "/"}
            key={x.id}
          >
            <div>
              <small>
                {date(x.created_at)} · {x.source}
              </small>
              <h3>{x.snapshot.model || x.reference}</h3>
              <span>
                {x.reference} · {x.phone}
              </span>
            </div>
            <strong>{statuses[x.status as keyof typeof statuses]}</strong>
          </a>
        ))}
      </div>
      {!rows.length && <p>Aucune demande pour cette recherche.</p>}
      {last && r.data.length > 25 && (
        <a
          href={
            "?" +
            new URLSearchParams({
              ...Object.fromEntries(
                Object.entries(q).filter((x): x is [string, string] => !!x[1]),
              ),
              apres: last.created_at,
              id: last.id,
            })
          }
        >
          Demandes suivantes →
        </a>
      )}
      <PhoneSearch />
    </>
  );
}
