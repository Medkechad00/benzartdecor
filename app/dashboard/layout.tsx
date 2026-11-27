import { Document, metadata as shared } from "@/components/Document";
export const dynamic = "force-dynamic";
export const metadata = {
  ...shared,
  title: "Espace atelier",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document>{children}</Document>;
}
