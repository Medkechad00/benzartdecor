import { StaffRecovery } from "@/components/StaffRecovery";
import { WorkshopAuth } from "@/components/dashboard/WorkshopAuth";
export default function Page() {
  return <WorkshopAuth><h1>Mot de passe oublié</h1><p className="deskAuthIntro">Recevez un lien pour choisir un nouveau mot de passe. Votre double authentification reste active.</p><StaffRecovery /></WorkshopAuth>;
}
