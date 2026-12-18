import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { Product } from "@/components/Product";
import { PurchaseFaqs } from "@/components/PurchaseFaqs";
import { estimate, isDuoPartner, type Model } from "@/lib/domain";
import { catalog, live } from "@/lib/db";
import { languages, type Language } from "@/lib/languages";
import { orderConditions } from "@/lib/order-content-data";
import { conditionText } from "@/lib/order-content";
import { BackLink } from "@/components/dashboard/Workshop";

export const metadata = { title: "Aperçu privé du modèle", robots: { index: false, follow: false } };

const names: Record<Language, string> = { fr: "Français", en: "English", ar: "العربية" };
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const [{ client }, { id }, query] = await Promise.all([staff(), params, searchParams]);
  const lang = languages.find((language) => language === query.lang) ?? "fr";
  const [r, terms] = await Promise.all([
    client.from("models").select("*").eq("id", id).maybeSingle(), orderConditions(),
  ]);
  if (r.error) throw r.error;
  if (!r.data) notFound();
  const m = r.data as Model;
  const duo = m.config.duo ? (await catalog()).find((x) => isDuoPartner(m, x)) : null;
  return (
    <>
      <div className="deskPreviewHead">
        <BackLink href={"/dashboard/catalogue/" + id + "/"}>Modifier le modèle</BackLink>
        <p>Aperçu privé · version {m.version}</p>
      </div>
      <nav className="deskEditorNav modelPreviewLanguages" aria-label="Langue de l’aperçu">
        {languages.map((language) => <a key={language} lang={language} href={`?lang=${language}`} aria-current={lang === language ? "page" : undefined}>{names[language]}</a>)}
      </nav>
      <div className="deskPreview" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        <Product
          key={lang}
          preview
          lang={lang}
          m={m}
          estimateDeliveryLabel={terms.estimateLabel[lang]}
          moroccoTiming={conditionText("{{moroccoTiming}}", lang, terms)}
          questions={<PurchaseFaqs lang={lang} journey="product" startingOffer={m.config.startingOffer && (m.config.startingOffer.deliveryScope ?? "standard")} />}
          phone={null}
          duo={duo || null}
          initial={estimate(m, { id: m.id, finish: m.config.finish, dims: m.config.reference, duo: false }, live)}
        />
      </div>
    </>
  );
}
