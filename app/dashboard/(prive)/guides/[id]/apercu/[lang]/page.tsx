import { notFound } from "next/navigation";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { guideContentSchema, isLegacyGuide } from "@/lib/guide-content";
import { languages, languageNames } from "@/lib/languages";
import { EditorialGuide } from "@/components/EditorialGuide";
import { guideConditions } from "@/lib/guide-data";
import { orderConditions } from "@/lib/order-content-data";
import { BackLink } from "@/components/dashboard/Workshop";

export const metadata = { title: "Aperçu privé du guide", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string; lang: string }> }) {
  const [{ id, lang }, { client }] = await Promise.all([params, staff()]);
  const language = languages.find((item) => item === lang);
  if (!language || !z.uuid().safeParse(id).success) notFound();
  const { data, error } = await client.from("guide_translations").select("draft,guides(kind)")
    .eq("guide_id", id).eq("language", language).maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  const kind = data.guides?.kind;
  return <>
    <div className="deskPreviewHead">
      <BackLink href={`/dashboard/guides/${id}/?lang=${lang}`}>Retour à l’éditeur</BackLink>
      <p>Aperçu privé · {languageNames[language]}</p>
    </div>
    <div className="deskPreview" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
      <EditorialGuide lang={language} id={isLegacyGuide(kind) ? kind : null}
        page={guideConditions(guideContentSchema.parse(data.draft), language, await orderConditions())} preview />
    </div>
  </>;
}
