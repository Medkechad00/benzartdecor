"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <section className="deskPanel deskCaseSection">
    <h1>Cette page est indisponible</h1>
    <p role="alert">Une erreur est survenue. Vous pouvez réessayer ou retourner au Bureau.</p>
    <div className="deskActions">
      <button type="button" className="btn yellow" onClick={retry}>Réessayer</button>
      <a className="btn light" href="/dashboard/">Revenir au Bureau</a>
    </div>
  </section>;
}
