import { staff } from "@/lib/dashboard";
import { Brand } from "@/components/Site";
import { WorkshopNav } from "@/components/dashboard/WorkshopNav";
import { Logout } from "@/components/AdminActions";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await staff();
  return (
    <>
      <header className="mast deskMast">
        <div className="wrap">
          <Brand />
          <div className="deskUtility">
            <a className="deskPublicLink" href="/">Voir le site <span aria-hidden="true">↗</span></a>
            <Logout />
          </div>
        </div>
      </header>
      <div className="deskShell">
        <WorkshopNav />
        <main id="contenu" className="adminContent">
          {children}
        </main>
      </div>
    </>
  );
}
