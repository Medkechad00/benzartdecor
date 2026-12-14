import { notFound } from "next/navigation";
import { EditorialGuide } from "@/components/EditorialGuide";
import { resolveGuide, publishedGuides } from "@/lib/guide-data";
import { guideUrl } from "@/lib/guide-content";
import { meta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return process.env.BENZART_BUILD_TARGET === "cloudflare"
    ? (await publishedGuides()).filter(g => g.language === "fr").map(g => ({ slug: g.slug })) : [];
}

export async function generateMetadata({ params }: Props) {
  const result = await resolveGuide("fr", (await params).slug);
  if (!result) notFound();
  const { guide, links } = result;
  return meta(guide.content.seoTitle || guide.content.title, guide.content.meta, guideUrl("fr", guide.slug), links);
}

export default async function Page({ params }: Props) {
  const result = await resolveGuide("fr", (await params).slug);
  if (!result) notFound();
  return <EditorialGuide lang="fr" id={result.guide.kind} page={result.guide.content} />;
}
