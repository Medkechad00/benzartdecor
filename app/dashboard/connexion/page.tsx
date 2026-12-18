import { Login } from "@/components/AdminActions";
import { WorkshopAuth } from "@/components/dashboard/WorkshopAuth";

export default function Page() {
  return <WorkshopAuth>
    <Login />
    <p className="atelierHint deskAuthNote">Accès réservé aux membres actifs de l’atelier, avec double authentification. Après une longue pause, reconnectez-vous ici.</p>
  </WorkshopAuth>;
}
