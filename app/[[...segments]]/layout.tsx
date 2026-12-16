import { PublicLayout } from "@/components/PublicLayout";
export { metadata, viewport } from "@/components/Document";
export default async function Layout({ children, params }: {
  children: React.ReactNode; params: Promise<{ segments?: string[] }>;
}) {
  const parts = (await params).segments || [], first = parts[0];
  const lang = first === "en" || first === "ar" ? first : "fr";
  const deferArabicSemibold = lang === "ar" && parts.length === 2 &&
    ["tawilat-qahwa", "tawilat-taam"].includes(parts[1]);
  return <PublicLayout lang={lang} deferArabicSemibold={deferArabicSemibold}>{children}</PublicLayout>;
}
