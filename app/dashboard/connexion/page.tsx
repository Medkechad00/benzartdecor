import { Brand } from "@/components/Site";
import { Login } from "@/components/AdminActions";
export default function Page() {
  return (
    <main id="contenu" className="loginPage">
      <Brand />
      <div className="loginBox">
        <p className="eyebrow">
          <span className="dash" /> Espace privé
        </p>
        <h1><span>Connexion à l’atelier</span></h1>
        <p>
          Utilisez votre compte personnel et votre application
          d’authentification.
        </p>
        <Login />
      </div>
      <a href="/">← Revenir au site</a>
    </main>
  );
}
