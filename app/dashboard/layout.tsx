import { Document, metadata as shared } from "@/components/Document";
import "./desk-base.css";
import "./desk-screens.css";
import { AtelierPwa } from "@/components/dashboard/AtelierPwa";
export const dynamic = "force-dynamic";
export const metadata = {
  ...shared,
  title: "Espace atelier",
  manifest: "/dashboard/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Benzart Atelier", statusBarStyle: "default" as const },
  icons: { icon: "/dashboard/icon-192.png", apple: "/dashboard/icon-192.png" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document><AtelierPwa/><div className="workshopDesk">{children}</div></Document>;
}
