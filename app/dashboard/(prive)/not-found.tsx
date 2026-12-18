export default function NotFound() {
  return <section className="atelierCard deskState">
    <h1>Élément introuvable</h1>
    <p>Cette référence n’existe pas, ou elle a été supprimée. Vérifiez-la ou recherchez le contact par son numéro.</p>
    <div className="deskActions">
      <a className="btn yellow" href="/dashboard/demandes/">Rechercher une demande</a>
      <a className="btn light" href="/dashboard/">Revenir au Bureau</a>
    </div>
  </section>;
}
