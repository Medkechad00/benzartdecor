import { AccountSetup } from "@/components/AccountSetup";
import { WorkshopAuth } from "@/components/dashboard/WorkshopAuth";

export default function Page() {
  return <WorkshopAuth>
    <h1>Activer mon accès</h1>
    <p className="deskAuthIntro">Ouvrez le lien de votre invitation ou de récupération puis choisissez votre mot de passe.</p>
    <AccountSetup />
  </WorkshopAuth>;
}
