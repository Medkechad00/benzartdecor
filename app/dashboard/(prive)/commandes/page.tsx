import { staff } from "@/lib/dashboard";
import { orderRows } from "@/lib/atelier-orders";
import { money, productionStates } from "@/lib/atelier-finance";
import { businessDay } from "@/lib/business-day";
import { Chevron, DeskTitle, DueDate, EmptyDesk, StatusTag } from "@/components/dashboard/Workshop";
import { DeskFilters, DeskSearch } from "@/components/dashboard/DeskFilters";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ client }, filters] = await Promise.all([staff(), searchParams]);
  const [data, people] = await Promise.all([orderRows(client, filters), client.rpc("atelier_staff")]);
  if (people.error) throw people.error;
  const today = businessDay();
  const pageUrl = (n: number) => {
    const p = new URLSearchParams(Object.entries(filters).filter((e): e is [string, string] => typeof e[1] === "string"));
    p.set("page", String(n));
    return "?" + p.toString();
  };
  const applied = [filters.etat, filters.responsable].filter(Boolean).length, filtered = applied > 0 || !!filters.q;
  return <>
    <DeskTitle title="Commandes" lede="Créées quand l’accord est consigné et l’acompte couvert." />
    <form className="deskToolbar">
      <DeskSearch value={filters.q} />
      <DeskFilters applied={applied}>
        <label><span className="deskScreenReader">Production</span><select name="etat" defaultValue={filters.etat || ""}>
          <option value="">Toute la production</option>
          {Object.entries(productionStates).map(([s, label]) => <option key={s} value={s}>{label}</option>)}
        </select></label>
        <label><span className="deskScreenReader">Responsable</span><select name="responsable" defaultValue={filters.responsable || ""}>
          <option value="">Toute l’équipe</option>
          {people.data.map((s) => <option key={s.user_id} value={s.user_id}>{s.display_name}</option>)}
        </select></label>
      </DeskFilters>
      <button className="btn light">Rechercher</button>
      {filtered && <a className="textlink" href="/dashboard/commandes/">Effacer</a>}
    </form>
    <section className="atelierGroup" aria-label="Liste des commandes">
      {data.rows.length ? <div className="deskTable">
        <div className="deskColumns" aria-hidden="true"><span>Client et commande</span><span>Production</span><span>Livraison</span><span className="end">Reste à encaisser</span><span /></div>
        <ul className="deskRows">{data.rows.map((o) => {
          const delivered = o.state === "livree";
          return <li key={o.id}><a className="deskRow" href={"/dashboard/commandes/" + o.reference + "/"}>
            <span className="deskRowMain"><strong dir="auto">{o.contact}</strong><span>{o.reference} · devis V{o.quote_acceptances.quote_number}</span></span>
            <span className="deskCell top"><StatusTag state={o.state}>{productionStates[o.state as keyof typeof productionStates]}</StatusTag></span>
            <span className="deskCell"><span className="deskPhoneLabel">Livraison : </span>{delivered ? "Effectuée" : <DueDate on={o.delivery_on} today={today} late="Prévue le" ahead="Le" unset="à préciser" />}</span>
            <span className="deskCell end"><span className="deskAmount">{o.balance ? money(o.balance) : "Soldée"}</span>{o.balance > 0 && <><br className="deskWideBreak" /> <DueDate on={o.balance_due_on} today={today} late="En retard depuis le" ahead="Échéance le" now="À encaisser aujourd’hui" unset="Échéance à préciser" /></>}</span>
            <Chevron />
          </a></li>;
        })}</ul>
      </div> : filtered ? <EmptyDesk large title="Aucune commande pour cette recherche" action={<a className="btn light" href="/dashboard/commandes/">Afficher toutes les commandes</a>}>Essayez une autre référence ou retirez un filtre.</EmptyDesk>
        : <EmptyDesk large title="Aucune commande" action={<a className="btn light" href="/dashboard/demandes/">Ouvrir les demandes</a>}>Un accord seul, ou un ancien statut d’acompte, ne crée pas de commande. Confirmez l’acompte depuis le dossier.</EmptyDesk>}
    </section>
    {(data.page > 1 || data.more) && <nav className="deskPagination" aria-label="Pages de commandes">
      {data.page > 1 && <a className="textlink" href={pageUrl(data.page - 1)}>Commandes précédentes</a>}
      {data.more && <a className="textlink next" href={pageUrl(data.page + 1)}>Commandes suivantes</a>}
    </nav>}
  </>;
}
