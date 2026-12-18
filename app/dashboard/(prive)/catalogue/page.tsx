import { staff } from "@/lib/dashboard";
import { categories } from "@/lib/domain";
import { ListOrdered, Plus } from "lucide-react";
import { DeskFilters } from "@/components/dashboard/DeskFilters";
import { DeskTitle, EmptyDesk, ModelCard, modelStatus } from "@/components/dashboard/Workshop";

export default async function Page({ searchParams }: { searchParams: Promise<{ collection?: string; statut?: string }> }) {
  const [{ client }, filters] = await Promise.all([staff(), searchParams]);
  let query = client.from("models").select("*").order("updated_at", { ascending: false });
  if (filters.collection && Object.hasOwn(categories, filters.collection)) query = query.eq("category", filters.collection as keyof typeof categories);
  if (filters.statut && Object.hasOwn(modelStatus, filters.statut)) query = query.eq("status", filters.statut as keyof typeof modelStatus);
  const { data, error } = await query;
  if (error) throw error;
  const filtered = !!(filters.collection || filters.statut);
  return <>
    <DeskTitle title="Catalogue" action={<div className="deskActions">
      <a className="btn light" href="/dashboard/catalogue/ordre/"><ListOrdered size={17} aria-hidden="true" /> Ordre et mise en avant</a>
      <a className="btn yellow" href="/dashboard/catalogue/nouveau/"><Plus size={18} aria-hidden="true" /> Ajouter un modèle</a>
    </div>} />
    <form className="deskToolbar">
      <DeskFilters applied={[filters.collection, filters.statut].filter(Boolean).length}>
        <label><span className="deskScreenReader">Collection</span><select name="collection" defaultValue={filters.collection || ""}>
          <option value="">Toutes les collections</option>
          {Object.entries(categories).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        </select></label>
        <label><span className="deskScreenReader">Publication</span><select name="statut" defaultValue={filters.statut || ""}>
          <option value="">Tous les états</option>
          {Object.entries(modelStatus).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        </select></label>
        <button className="btn light">Filtrer</button>
      </DeskFilters>
      {filtered && <a className="textlink" href="/dashboard/catalogue/">Effacer les filtres</a>}
    </form>
    {data.length ? <div className="deskCatalog">{data.map((model) => <ModelCard key={model.id} model={model} />)}</div>
      : <div className="atelierGroup">{filtered
        ? <EmptyDesk large title="Aucun modèle pour ces filtres" action={<a className="btn light" href="/dashboard/catalogue/">Afficher tout le catalogue</a>}>Modifiez les filtres pour voir d’autres pièces.</EmptyDesk>
        : <EmptyDesk large title="Votre catalogue est vide">Créez un brouillon pour ajouter votre première pièce.</EmptyDesk>}</div>}
  </>;
}
