import { Brand } from "@/components/Site";
import { AccountSetup } from "@/components/AccountSetup";
export default function Page() {
  return (
    <main id="contenu" className="loginPage">
      <Brand />
      <div className="loginBox">
        <h1><span>Activer mon accès</span></h1>
        <p>
          Ouvrez le lien de votre invitation ou de récupération puis choisissez
          votre mot de passe.
        </p>
        <AccountSetup />
      </div>
    </main>
  );
}
