import { staff } from "@/lib/dashboard";
import { Brand } from "@/components/Site";
import { WorkshopNav } from "@/components/dashboard/WorkshopNav";
import { Logout } from "@/components/AdminActions";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await staff();
  return <div className="deskShell">
    <WorkshopNav brand={<Brand />} logout={<Logout />} />
    <main id="contenu" className="adminContent">{children}</main>
  </div>;
}
