import { PublicLayout } from "@/components/PublicLayout";
export { metadata } from "@/components/Document";
export default async function Layout({ children, params }: {
  children: React.ReactNode; params: Promise<{ segments?: string[] }>;
}) {
  const first = (await params).segments?.[0];
  const lang = first === "en" || first === "ar" ? first : "fr";
  return <PublicLayout lang={lang}>{children}</PublicLayout>;
}
