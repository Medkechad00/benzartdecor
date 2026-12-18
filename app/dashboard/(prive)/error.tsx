"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <section className="atelierCard deskState">
    <h1>Cette page est indisponible</h1>
    <p role="alert">Les données n’ont pas pu être chargées. Rien n’a été modifié.</p>
    <div className="deskActions">
      <button type="button" className="btn yellow" onClick={retry}>Réessayer</button>
      <a className="btn light" href="/dashboard/">Revenir au Bureau</a>
    </div>
  </section>;
}
