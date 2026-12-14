import { PublicLink } from "./PublicLink";
import { WorkshopPage } from "./WorkshopPage";
import { InquiryForm } from "./InquiryForm";
import { WhatsApp } from "./PublicClient";
import { settings } from "@/lib/db";
import { paths, type Language } from "@/lib/languages";
import copy from "@/lib/article-copy.json";
import labels from "@/lib/nav-copy.json";
import { words } from "@/lib/words";

type ID = "project" | "workshop" | "contact" | "privacy" | "legal";

export async function LocalizedArticle({ lang, id }: { lang: Exclude<Language, "fr">; id: ID }) {
  if (id === "workshop") return <WorkshopPage lang={lang} />;

  const s = await settings(), p = paths[lang], t = labels[lang], content = copy[lang][id], w = words[lang];
  const mail = <PublicLink href={"mailto:" + s.email} dir="ltr">{s.email}</PublicLink>;
  return <div className="wrap">
    <PublicLink className="crumb" href={p.home}>{t.home}</PublicLink>
    <div className="pageIntro"><h1>{content[0]}</h1></div>
    <div className="editorial"><article>
      {content.slice(1).map((line, index) => index % 2 === 0 ? <h2 key={index}>{line}</h2> : <p key={index}>{line}</p>)}
      {id === "project" && <>
        <PublicLink href={p.collection}>{t.collection}</PublicLink>
        <p>{w.pdf}</p>
        <InquiryForm lang={lang} channel="inspiration" phone={s.whatsapp} />
      </>}
      {id === "contact" && <>
        <p>{mail}</p>
        <WhatsApp phone={s.whatsapp} lang={lang} message={content[0]}>{w.chat}</WhatsApp>
        <p><PublicLink href={p.project}>{t.project}</PublicLink></p>
      </>}
      {(id === "privacy" || id === "legal") && <p>{mail}{id === "legal" && <> · <PublicLink href={p.privacy}>{t.privacy}</PublicLink></>}</p>}
    </article></div>
  </div>;
}
