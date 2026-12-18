import { BackLink } from "./Workshop";

export function WorkshopAuth({ children }: { children: React.ReactNode }) {
  return <main id="contenu" className="deskAuth">
    <div className="deskAuthMain">
      <a className="atelierBrand" href="/dashboard/connexion/"><img src="/marque.png" width="34" height="26" alt="" />Benzart Atelier</a>
      <div className="deskAuthBox">{children}</div>
      <BackLink href="/">Revenir au site</BackLink>
    </div>
    <div className="deskAuthPhoto" aria-hidden="true" />
  </main>;
}
