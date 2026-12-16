import { deskInquiries, sources, staff } from "@/lib/dashboard";
import { statuses } from "@/lib/domain";
import { PhoneSearch } from "@/components/PhoneSearch";
import { recipeWhatsAppPilot } from "@/lib/recipe-whatsapp";
import { DeskTitle, EmptyDesk, RequestList } from "@/components/dashboard/Workshop";
import { DeskFilters } from "@/components/dashboard/DeskFilters";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ client }, filters] = await Promise.all([staff(), searchParams]);
  const { rows, params, hasNext } = await deskInquiries(client, filters);
  const next = new URLSearchParams(params);
  const last = rows.at(-1);
  if (last) {
    next.set("apres", last.created_at);
    next.set("id", last.id);
  }
  return <>
    <DeskTitle title="Demandes" />
    <DeskFilters applied={params.has("statut") || params.has("source")}><form className="filters deskFilters">
      <label>Statut<select name="statut" defaultValue={params.get("statut") ?? ""}>
        <option value="">Tous les statuts</option>
        {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <label>Source<select name="source" defaultValue={params.get("source") ?? ""}>
        <option value="">Toutes les sources</option>
        {sources.map((key) => <option key={key} value={key}>{key}</option>)}
      </select></label>
      <button className="btn light">Rechercher</button>
      {(params.has("statut") || params.has("source")) && <a className="textlink" href="/dashboard/demandes/">Effacer les filtres</a>}
    </form></DeskFilters>
    <section className="deskPanel" aria-label="Liste des demandes">
      {rows.length ? <RequestList rows={rows} query={params.toString()} /> : <EmptyDesk><strong>Aucune demande pour cette recherche</strong><p>Modifiez le statut ou la source.</p></EmptyDesk>}
      {hasNext && <div className="deskPagination"><a className="textlink" href={`?${next}`}>Demandes suivantes →</a></div>}
    </section>
    <div className="deskFindContact"><PhoneSearch whatsappPilot={recipeWhatsAppPilot()} /></div>
  </>;
}
