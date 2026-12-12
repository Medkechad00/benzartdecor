import { StickyPanel } from "./PublicScroll";
import { settings } from "@/lib/db";
import { paths, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import { projectCopy } from "@/lib/public-request-copy";
import { Crumbs, SectionTitle } from "./Site";
import { InquiryForm } from "./InquiryForm";
import { EditorialLink } from "./EditorialLink";
import { WhatsApp } from "./PublicClient";
import { PurchaseFaqs } from "./PurchaseFaqs";

export async function CustomProject({ lang = "fr" }: { lang?: Language }) {
  const { whatsapp, email } = await settings();
  const copy = projectCopy[lang], p = paths[lang];
  return (
    <article className="wrap projectPage">
      <Crumbs lang={lang} items={[[nav[lang].project]]} />
      <header className="projectOpening">
        <h1><span className="sectionHighlight">{copy.title}</span></h1>
        <p className="sectionLead">{copy.intro}</p>
      </header>
      <div className="projectWorkspace">
        <section>
          <SectionTitle>{copy.prepareTitle}</SectionTitle>
          <dl className="projectDetails">
            {copy.prepare.map(({ title, text }) => (
              <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </section>
        <StickyPanel className="customProjectForm" labelledBy="project-form">
          <SectionTitle id="project-form">{copy.formTitle}</SectionTitle>
          <p>{copy.formIntro}</p>
          <InquiryForm lang={lang} channel="inspiration" phone={whatsapp} email={email} />
        </StickyPanel>
      </div>
      <PurchaseFaqs lang={lang} journey="order" />
      <div className="projectNext">
        <section>
          <SectionTitle>{copy.processTitle}</SectionTitle>
          <p>{copy.processText}</p>
          <EditorialLink href={p.workshop} lang={lang}>{copy.workshopAction}</EditorialLink>
          {whatsapp && (
            <WhatsApp lang={lang} phone={whatsapp} message={copy.chatMessage} editorial>
              {copy.chatAction}
            </WhatsApp>
          )}
        </section>
        <section>
          <SectionTitle>{copy.modelTitle}</SectionTitle>
          <p>{copy.modelText}</p>
          <div className="projectLinks">
            <EditorialLink href={p.collection} lang={lang}>{nav[lang].collection}</EditorialLink>
            <EditorialLink href={p.coffee} lang={lang}>{nav[lang].coffee}</EditorialLink>
          </div>
        </section>
      </div>
    </article>
  );
}
