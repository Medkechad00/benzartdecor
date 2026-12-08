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
  const mail = <a href={"mailto:" + s.email} dir="ltr">{s.email}</a>;
  return <div className="wrap">
    <a className="crumb" href={p.home}>{t.home}</a>
    <div className="pageIntro"><h1>{content[0]}</h1></div>
    <div className="editorial"><article>
      {content.slice(1).map((line, index) => index % 2 === 0 ? <h2 key={index}>{line}</h2> : <p key={index}>{line}</p>)}
      {id === "project" && <>
        <a href={p.collection}>{t.collection}</a>
        <p>{w.pdf}</p>
        <InquiryForm lang={lang} channel="inspiration" phone={s.whatsapp} />
      </>}
      {id === "contact" && <>
        <p>{mail}</p>
        <WhatsApp phone={s.whatsapp} lang={lang} message={content[0]}>{w.chat}</WhatsApp>
        <p><a href={p.project}>{t.project}</a></p>
      </>}
      {(id === "privacy" || id === "legal") && <p>{mail}{id === "legal" && <> · <a href={p.privacy}>{t.privacy}</a></>}</p>}
    </article></div>
  </div>;
}
