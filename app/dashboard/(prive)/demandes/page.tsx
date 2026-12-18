import { Plus } from "lucide-react";
import { deskInquiries, sources, staff } from "@/lib/dashboard";
import { statuses } from "@/lib/domain";
import { DeskTitle, EmptyDesk, RequestList } from "@/components/dashboard/Workshop";
import { DeskFilters, DeskSearch } from "@/components/dashboard/DeskFilters";

const sourceNames: Record<string, string> = { google: "Google", instagram: "Instagram", direct: "Accès direct", autre: "Autre site", inconnue: "Non renseignée" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ client }, filters] = await Promise.all([staff(), searchParams]);
  const [{ rows, params, hasNext }, people] = await Promise.all([deskInquiries(client, filters), client.rpc("atelier_staff")]);
  if (people.error) throw people.error;
  const next = new URLSearchParams(params);
  const last = rows.at(-1);
  if (last) {
    next.set("apres", last.created_at);
    next.set("id", last.id);
  }
  const first = new URLSearchParams(params);
  first.delete("apres");
  first.delete("id");
  const applied = ["statut", "source", "responsable"].filter((key) => params.has(key)).length;
  const filtered = applied > 0 || params.has("q");
  return <>
    <DeskTitle title="Demandes" action={<a className="btn yellow" href="/dashboard/demandes/nouvelle/"><Plus size={18} aria-hidden="true" /> Nouvelle demande WhatsApp</a>} />
    <form className="deskToolbar">
      <DeskSearch value={params.get("q") ?? ""} />
      <DeskFilters applied={applied}>
        <label><span className="deskScreenReader">Statut</span><select name="statut" defaultValue={params.get("statut") ?? ""}>
          <option value="">Tous les statuts</option>
          {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label><span className="deskScreenReader">Source</span><select name="source" defaultValue={params.get("source") ?? ""}>
          <option value="">Toutes les sources</option>
          {sources.map((key) => <option key={key} value={key}>{sourceNames[key] ?? key}</option>)}
        </select></label>
        <label><span className="deskScreenReader">Responsable</span><select name="responsable" defaultValue={params.get("responsable") ?? ""}>
          <option value="">Toute l’équipe</option>
          {people.data.map((p) => <option key={p.user_id} value={p.user_id}>{p.display_name}</option>)}
        </select></label>
      </DeskFilters>
      <button className="btn light">Rechercher</button>
      {filtered && <a className="textlink" href="/dashboard/demandes/">Effacer</a>}
    </form>
    <section className="atelierGroup" aria-label="Liste des demandes">
      {rows.length ? <RequestList rows={rows} query={params.toString()} />
        : filtered || params.has("apres") ? <EmptyDesk large title="Aucune demande pour cette recherche" action={<a className="btn light" href="/dashboard/demandes/">Afficher toutes les demandes</a>}>Essayez un autre numéro, une référence BD-… ou retirez un filtre.</EmptyDesk>
        : <EmptyDesk large title="Aucune demande enregistrée" action={<a className="btn light" href="/dashboard/demandes/nouvelle/">Saisir une conversation</a>}>Les conversations WhatsApp saisies par l’équipe apparaîtront ici.</EmptyDesk>}
    </section>
    {(params.has("apres") || hasNext) && <nav className="deskPagination" aria-label="Pages de demandes">
      {params.has("apres") && <a className="textlink" href={`?${first}`}>Revenir aux plus récentes</a>}
      {hasNext && <a className="textlink next" href={`?${next}`}>Demandes suivantes</a>}
    </nav>}
  </>;
}
