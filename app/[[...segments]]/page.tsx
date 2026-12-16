import { notFound } from "next/navigation";
import sitemap from "@/app/sitemap";
import { TranslatedPage, translatedMeta } from "@/components/TranslatedPage";
import * as HomeFR from "@/components/public-pages/fr/page";
import * as HomeEN from "@/components/public-pages/en/page";
import * as HomeAR from "@/components/public-pages/ar/page";
import * as Collection from "@/components/public-pages/fr/[collection]/page";
import * as Model from "@/components/public-pages/fr/[collection]/[slug]/page";
import * as Guides from "@/components/public-pages/fr/guides/page";
import * as Guide from "@/components/public-pages/fr/guides/[slug]/page";
import * as Stories from "@/components/public-pages/fr/realisations/page";
import * as Story from "@/components/public-pages/fr/realisations/[slug]/page";
import * as Project from "@/components/public-pages/fr/projet-sur-mesure/page";
import * as Delivery from "@/components/public-pages/fr/livraison/page";
import * as Contact from "@/components/public-pages/fr/contact/page";
import * as Workshop from "@/components/public-pages/fr/atelier-et-commande/page";
import * as Privacy from "@/components/public-pages/fr/confidentialite/page";
import * as Legal from "@/components/public-pages/fr/mentions-legales/page";
export const revalidate = 60;
type Props = { params: Promise<{ segments?: string[] }> };
const pages = { "projet-sur-mesure": Project, livraison: Delivery, contact: Contact,
  "atelier-et-commande": Workshop, confidentialite: Privacy, "mentions-legales": Legal };
function french(parts: string[]) {
  if (!parts.length) return { module: HomeFR, params: {} };
  if (parts.length === 1 && parts[0] in pages) return { module: pages[parts[0] as keyof typeof pages], params: {} };
  if (["tables-basses", "tables-a-manger"].includes(parts[0]) && parts.length <= 2)
    return { module: parts.length === 1 ? Collection : Model, params: { collection: parts[0], slug: parts[1] } };
  if (parts[0] === "guides" && parts.length <= 2) return { module: parts.length === 1 ? Guides : Guide, params: { slug: parts[1] } };
  if (parts[0] === "realisations" && parts.length <= 2) return { module: parts.length === 1 ? Stories : Story, params: { slug: parts[1] } };
  return null;
}
// Keep every historical URL and its original page/metadata implementation. The
// common dynamic root permits Next client navigation across locales as well.
export async function generateStaticParams() {
  return (await sitemap()).map(row => ({ segments: new URL(row.url).pathname.split("/").filter(Boolean) }));
}
export async function generateMetadata({ params }: Props) {
  const parts = (await params).segments || [], first = parts[0];
  if (first === "en" || first === "ar") {
    if (parts.length === 1) return (first === "en" ? HomeEN : HomeAR).metadata;
    return translatedMeta(first, { params: Promise.resolve({ segments: parts.slice(1) }) });
  }
  const route = french(parts); if (!route) return { title: "Page introuvable", robots: { index: false } };
  const module = route.module;
  if ("generateMetadata" in module) return module.generateMetadata({ params: Promise.resolve(route.params) } as never);
  return "metadata" in module ? module.metadata : {};
}
export default async function Page({ params }: Props) {
  const parts = (await params).segments || [], first = parts[0];
  if (first === "en" || first === "ar") {
    if (parts.length === 1) { const Home = (first === "en" ? HomeEN : HomeAR).default; return <Home />; }
    return <TranslatedPage lang={first} props={{ params: Promise.resolve({ segments: parts.slice(1) }) }} />;
  }
  const route = french(parts); if (!route) notFound();
  const Content = route.module.default;
  return <Content params={Promise.resolve(route.params) as never} />;
}
