import { staff } from "@/lib/dashboard";
import { DeskTitle, EmptyDesk, ModelCard, RequestList } from "@/components/dashboard/Workshop";

export default async function Page() {
  const { client } = await staff();
  const [incoming, followUp, drafts, recent] = await Promise.all([
    client.from("inquiries").select("id,reference,status,created_at,snapshot").eq("status", "nouvelle").order("created_at", { ascending: false }).limit(8),
    client.from("inquiries").select("id,reference,status,created_at,snapshot").eq("status", "devis").order("created_at", { ascending: false }).limit(8),
    client.from("models").select("*").eq("status", "brouillon").order("updated_at", { ascending: false }).limit(6),
    client.from("models").select("*").neq("status", "brouillon").order("updated_at", { ascending: false }).limit(6),
  ]);
  for (const result of [incoming, followUp, drafts, recent]) if (result.error) throw result.error;
  const candidates = [...(drafts.data ?? []), ...(recent.data ?? [])];
  const models = [...candidates.filter((model) => model.config.images.length), ...candidates.filter((model) => !model.config.images.length)].slice(0, 2);
  const pending = [...(incoming.data ?? []), ...(followUp.data ?? [])].slice(0, 8);
  return <>
    <DeskTitle title="Bureau de l’atelier" />
    <div className="deskHomeGrid">
      <section className="deskPanel deskInbox" aria-labelledby="a-traiter">
        <header className="deskPanelHead">
          <div><h2 id="a-traiter">Demandes à traiter</h2><p>Nouvelles demandes et devis à suivre</p></div>
          <a className="textlink" href="/dashboard/demandes/">Toutes les demandes <span aria-hidden="true">↗</span></a>
        </header>
        {pending.length ? <RequestList rows={pending} /> : <EmptyDesk><strong>Aucune demande à traiter</strong><p>Les nouvelles demandes et les devis envoyés apparaîtront ici.</p></EmptyDesk>}
        {(followUp.data?.length ?? 0) > 0 && <div className="deskPagination"><a className="textlink" href="/dashboard/demandes/?statut=devis">Suivre les devis envoyés</a></div>}
      </section>
      <aside className="deskWorkbench" aria-labelledby="sur-etabli">
        <header className="deskPanelHead">
          <div><h2 id="sur-etabli">Sur l’établi</h2><p>Pièces en brouillon ou récemment modifiées</p></div>
        </header>
        {models.length ? <div className="deskWorkbenchModels">{models.map((model) => <ModelCard key={model.id} model={model} compact />)}</div> :
          <EmptyDesk><strong>Aucun modèle enregistré</strong><p>Créez un brouillon pour ajouter une première pièce.</p></EmptyDesk>}
        <a className="btn yellow" href="/dashboard/catalogue/nouveau/">Créer un modèle</a>
      </aside>
    </div>
  </>;
}
