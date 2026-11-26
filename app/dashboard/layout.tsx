export const dynamic = "force-dynamic";
export const metadata = {
  title: "Espace atelier",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
