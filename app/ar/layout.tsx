import { PublicLayout } from "@/components/PublicLayout";
export { metadata } from "@/components/Document";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <PublicLayout lang="ar">{children}</PublicLayout>;
}
