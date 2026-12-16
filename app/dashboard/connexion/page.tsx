import { Login } from "@/components/AdminActions";
import { WorkshopAuth } from "@/components/dashboard/WorkshopAuth";

export default function Page() {
  return <WorkshopAuth><Login /></WorkshopAuth>;
}
