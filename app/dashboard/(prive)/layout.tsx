import { staff } from "@/lib/dashboard";
import { WorkshopNav } from "@/components/dashboard/WorkshopNav";
import { Logout } from "@/components/AdminActions";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await staff();
  return <div className="deskShell">
    <WorkshopNav brand={<a className="atelierBrand" href="/dashboard/"><img src="/marque.png" width="34" height="26" alt=""/>Benzart Atelier</a>} logout={<Logout />} />
    <main id="contenu" className="adminContent">{children}</main>
  </div>;
}
