import { Inbox, PhoneForwarded, Plus } from "lucide-react";
import { bureauOrders } from "@/lib/atelier-orders";
import { AtelierOrderQueues, queueCount } from "@/components/dashboard/AtelierOrderQueues";
import { staff, deskInquiries } from "@/lib/dashboard";
import { Chevron, DueDate, EmptyDesk, LoadProblem, RequestList } from "@/components/dashboard/Workshop";
import { DeskSearch } from "@/components/dashboard/DeskFilters";
import { dueFollowUps } from "@/lib/atelier-workflow";
import { businessDay } from "@/lib/business-day";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ client, user }, filters] = await Promise.all([staff(), searchParams]);
  const [people, inbox, due, orders] = await Promise.all([
    client.rpc("atelier_staff"),
    deskInquiries(client, { ...filters, statut: "nouvelle", canal: "whatsapp" }).then((data) => data, () => null),
    dueFollowUps(client, filters.responsable, filters.q).then((data) => data, () => null),
    bureauOrders(client, filters),
  ]);
  if (people.error) throw people.error;
  const today = businessDay();
  const filtered = !!(filters.q || filters.responsable);
  const inboxCount = inbox ? inbox.rows.length + (inbox.hasNext ? "+" : "") : "!";
  const dueCount = due ? due.rows.length + (due.more ? "+" : "") : "!";
  const lateDue = !!due?.rows.some((f) => f.due_on < today);
  const lateBalance = !!orders.balances.data?.some((o) => o.balance_due_on && o.balance_due_on < today);
  const pulse = [
    ["#nouvelles", "Nouvelles demandes", inboxCount, false],
    ["#relances", "Relances dues", dueCount, lateDue],
    ["#livraisons", "Livraisons proches", queueCount(orders.deliveries.data), false],
    ["#soldes", "Soldes à encaisser", queueCount(orders.balances.data), lateBalance],
  ] as const;
  return <>
    <header className="deskHeading">
      <div>
        <h1>Bureau</h1>
        <p className="deskToday">{new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Africa/Casablanca" }).format(new Date())}</p>
      </div>
      <a className="btn yellow" href="/dashboard/demandes/nouvelle/"><Plus size={18} aria-hidden="true" /> Nouvelle demande WhatsApp</a>
    </header>
    <form className="deskToolbar">
      <DeskSearch value={filters.q} />
      <label className="deskInline">
        <span className="deskScreenReader">Responsable</span>
        <select name="responsable" defaultValue={filters.responsable || ""}>
          <option value="">Toute l’équipe</option>
          {people.data.map((p) => <option key={p.user_id} value={p.user_id}>{p.user_id === user.id ? "Moi · " : ""}{p.display_name}</option>)}
        </select>
      </label>
      <button className="btn light">Rechercher</button>
      {filtered && <a className="textlink" href="/dashboard/">Effacer</a>}
    </form>
    <nav className="deskPulse" aria-label="À traiter">
      {pulse.map(([href, label, count, late]) => <a key={href} href={href}><span>{label}</span><span className="deskCount" data-late={late}>{count}</span></a>)}
    </nav>
    <div className="atelierQueues">
      <div>
        <section className="atelierSection" id="nouvelles" aria-label="Nouvelles demandes">
          <div className="deskSectionHead"><Inbox size={18} aria-hidden="true" /><h2>Nouvelles demandes</h2>{!!inbox?.rows.length && <span className="deskCount">{inboxCount}</span>}</div>
          <div className="atelierGroup">
            {!inbox ? <LoadProblem>Les demandes n’ont pas pu être chargées.</LoadProblem>
              : inbox.rows.length ? <RequestList rows={inbox.rows} compact />
              : <EmptyDesk>{filtered ? "Aucune nouvelle demande pour ces critères." : "Aucune nouvelle demande. Enregistrez ici la prochaine conversation WhatsApp."}</EmptyDesk>}
          </div>
          <div className="deskSectionFoot"><a className="textlink" href="/dashboard/demandes/">Toutes les demandes et les dossiers historiques</a></div>
        </section>
        <section className="atelierSection" id="relances" aria-label="Relances dues">
          <div className="deskSectionHead"><PhoneForwarded size={18} aria-hidden="true" /><h2>Relances dues</h2>{!!due?.rows.length && <span className="deskCount" data-late={lateDue}>{dueCount}</span>}</div>
          <div className="atelierGroup">
            {!due ? <LoadProblem>Les relances n’ont pas pu être chargées.</LoadProblem>
              : due.rows.length ? <ul className="deskRows">{due.rows.map((f) => {
                const details = f.inquiries.project_details;
                const name = details && typeof details === "object" && !Array.isArray(details) && typeof details.display_name === "string" ? details.display_name : f.inquiries.phone;
                return <li key={f.id}><a className="deskRow" href={"/dashboard/demandes/" + f.inquiries.reference + "/#relance-" + f.id}>
                  <span className="deskRowMain">
                    <strong dir="auto">{name || f.inquiries.reference}</strong>
                    <span>{f.inquiries.reference} · <bdi>{f.assigned_name}</bdi></span>
                  </span>
                  <span className="deskRowSide"><DueDate on={f.due_on} today={today} /></span>
                  <Chevron />
                </a></li>;
              })}</ul>
              : <EmptyDesk>Aucune relance due{filtered ? " pour ces critères" : " aujourd’hui"}.</EmptyDesk>}
          </div>
          {due?.more && <div className="deskSectionFoot"><p className="atelierHint">Les 50 relances les plus anciennes sont affichées.</p></div>}
        </section>
      </div>
      <div><AtelierOrderQueues data={orders} /></div>
    </div>
  </>;
}
