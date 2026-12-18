import { PackageCheck, Wallet } from "lucide-react";
import type { bureauOrders } from "@/lib/atelier-orders";
import { money, productionStates } from "@/lib/atelier-finance";
import { Chevron, DueDate, EmptyDesk, LoadProblem } from "./Workshop";

type Orders = Awaited<ReturnType<typeof bureauOrders>>;
export const queueCount = (rows?: unknown[] | null) => rows ? rows.length > 50 ? "50+" : String(rows.length) : "!";

export function AtelierOrderQueues({ data }: { data: Orders }) {
  return <>{(["deliveries", "balances"] as const).map((kind) => {
    const result = data[kind], delivery = kind === "deliveries", Icon = delivery ? PackageCheck : Wallet;
    const late = !delivery && result.data?.some((o) => o.balance_due_on && o.balance_due_on < data.today);
    return <section className="atelierSection" key={kind} id={delivery ? "livraisons" : "soldes"} aria-label={delivery ? "Livraisons proches" : "Soldes à encaisser"}>
      <div className="deskSectionHead">
        <Icon size={18} aria-hidden="true" />
        <h2>{delivery ? "Livraisons des 7 prochains jours" : "Soldes à encaisser"}</h2>
        {!!result.data?.length && <span className="deskCount" data-late={late}>{queueCount(result.data)}</span>}
      </div>
      <div className="atelierGroup">
        {result.error ? <LoadProblem>{delivery ? "Les livraisons" : "Les soldes"} n’ont pas pu être chargés.</LoadProblem>
          : result.data?.length ? <ul className="deskRows">{result.data.slice(0, 50).map((o) => {
            const details = o.project_details && typeof o.project_details === "object" && !Array.isArray(o.project_details) ? o.project_details : {};
            return <li key={o.id}><a className="deskRow" href={"/dashboard/commandes/" + o.reference + "/"}>
              <span className="deskRowMain">
                <strong dir="auto">{String(details.display_name || o.phone || o.inquiry_reference)}</strong>
                <span>{details.project_label ? <><bdi>{String(details.project_label)}</bdi> · </> : null}<span className="deskRef">{o.reference}</span></span>
              </span>
              <span className="deskRowSide">
                {delivery ? <>
                  <strong className="deskAmount"><DueDate on={o.delivery_on} today={data.today} /></strong>
                  <span>{productionStates[o.state as keyof typeof productionStates]}</span>
                </> : <>
                  <span className="deskAmount">{money(o.balance_cents!)}</span>
                  <DueDate on={o.balance_due_on} today={data.today} now="À encaisser aujourd’hui" ahead="Échéance le" unset="Échéance à préciser" />
                </>}
              </span>
              <Chevron />
            </a></li>;
          })}</ul>
          : <EmptyDesk>{delivery ? "Aucune livraison planifiée dans les sept prochains jours." : "Aucun solde à encaisser pour ces critères."}</EmptyDesk>}
      </div>
      {result.data && result.data.length > 50 && <div className="deskSectionFoot"><a className="textlink" href="/dashboard/commandes/">Voir toutes les commandes</a></div>}
    </section>;
  })}</>;
}
