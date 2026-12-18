import { notFound } from "next/navigation";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { blankGuide, guideContentSchema } from "@/lib/guide-content";
import { languages, languageNames } from "@/lib/languages";
import { BackLink, DeskTitle } from "@/components/dashboard/Workshop";
import { GuideEditor } from "../editor";
import "../guides.css";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, query, { client }] = await Promise.all([params, searchParams, staff()]);
  if (!z.uuid().safeParse(id).success) notFound();
  const language = languages.find((lang) => lang === query.lang) ?? "fr";
  const [guide, translations, models] = await Promise.all([
    client.from("guides").select("id").eq("id", id).maybeSingle(),
    client.from("guide_translations").select("*").eq("guide_id", id),
    client.from("models").select("id,name").eq("status", "publie").order("name"),
  ]);
  if (guide.error) throw guide.error;
  if (translations.error) throw translations.error;
  if (models.error) throw models.error;
  if (!guide.data) notFound();
  const row = translations.data.find((translation) => translation.language === language);
  const draft = row ? guideContentSchema.parse(row.draft) : blankGuide;
  return <>
    <BackLink href="/dashboard/guides/">Retour aux guides</BackLink>
    <DeskTitle title={row ? draft.title || "Guide sans titre" : "Nouvelle traduction"} language={row && draft.title ? language : undefined} />
    <nav aria-label="Traductions du guide" className="deskEditorNav guideTabs">
      {languages.map((lang) => <a key={lang} lang={lang} href={`?lang=${lang}`} aria-current={lang === language ? "page" : undefined}>{languageNames[lang]}</a>)}
    </nav>
    <GuideEditor key={id + language} id={id} language={language} draft={draft} models={models.data} initial={{
      version: row?.version ?? 0, slug: row?.slug ?? "", locked: row?.slug_locked ?? false,
      published: row?.published != null,
    }} />
  </>;
}
