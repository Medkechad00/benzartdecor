import Image from "next/image";
import greenResinDetail from "@/supabase/demo/photos/verte-detail.webp";
import walnutResinDetail from "@/supabase/demo/photos/noyer-detail.webp";
import type { Language } from "@/lib/languages";
import { paths, translationReady } from "@/lib/languages";
import { catalog } from "@/lib/db";
import { publishedStories } from "@/lib/story-data";
import { ModelReviewCard, Picture, SectionTitle } from "./Site";
import { SplitAction } from "./component-review/Preview";
import {
  ReviewBanner,
  ReviewBannerLink,
  ReviewFaq,
  reviewPhoto,
} from "./component-review/ReviewSections";
import { ClientStories } from "./ClientStories";
import { EditorialLink } from "./EditorialLink";
import { UiIcon } from "./BrandIcons";
import { photoAlt } from "@/lib/words";
import text from "@/lib/home-copy.json";
import reviewCopy from "@/lib/component-review-copy.json";
import type { Model } from "@/lib/domain";
import { splitCopy } from "@/lib/editorial";
import { guideCardData, guideVisual } from "@/lib/guides";
import { publishedGuides } from "@/lib/guide-data";
import { GuideAwareLink } from "./GuideAwareLink";
import { GuideCard } from "./GuideCard";
import { conditionText, faqEntries, historicFaqAnchors } from "@/lib/order-content";
import { orderConditions, orderFaq } from "@/lib/order-content-data";
import { catalogueDisplay } from "@/lib/catalogue-display-data";
import { selectedModels, type CatalogueModel } from "@/lib/catalogue-display";

const workshopPhotos = [
  "/photos/atelier.webp",
  walnutResinDetail,
  greenResinDetail,
] as const;

export async function HomePage({ lang }: { lang: Language }) {
  const [allModels, stories, allGuides, display, faqDocument, terms] = await Promise.all([
    catalog(),
    publishedStories(),
    publishedGuides(),
    catalogueDisplay(),
    orderFaq(),
    orderConditions(),
  ]);
  const featuredGuides = allGuides.filter((guide) => guide.language === lang && guide.home !== null)
    .sort((a, b) => (a.home ?? 0) - (b.home ?? 0));
  const t = text[lang],
    p = paths[lang];
  const revision = reviewCopy[lang].homeRevision;
  const models = allModels.filter((m) => translationReady(m, lang));
  const dining = models.filter((m) => m.category === "tables-a-manger");
  const coffee = models.filter((m) => m.category === "tables-basses");
  const clear = dining.find((m) => m.slug === "rive-transparente");
  const natural = dining.find((m) => m.slug === "bords-naturels");
  const round = coffee.find((m) => m.slug === "ronde-fumee");
  const hero = clear ?? dining[0] ?? coffee[0];
  const view = (m: Model, path?: string) => {
    const i = Math.max(
      0,
      m.config.images.findIndex((im) => im.path === path),
    );
    return { ...m.config.images[i], alt: photoAlt(m, i, lang) };
  };
  const heroPhoto = hero && view(hero, "rive-transparente.webp");
  const finishedPlate =
    clear?.config.images.some((image) => image.path === "rive-detail.webp") &&
    view(clear, "rive-detail.webp");
  const automaticSelection = [
    clear ?? dining[0],
    dining.find((m) => m.slug === "ronde-en-noyer") ?? coffee[1],
    round ?? coffee[0],
    coffee.find((m) => m.slug === "riviere-fumee") ?? coffee[2],
    natural ?? dining[1],
    dining.find((m) => m.slug === "riviere-verte") ?? dining[2],
    ...dining,
    ...coffee,
  ]
    .filter((m, index, list): m is CatalogueModel => Boolean(m && list.findIndex((item) => item?.id === m.id) === index))
    .slice(0, 6);
  const manual = display.home?.model_ids;
  const selection = manual ? selectedModels(models, manual) : automaticSelection;
  const title = (value: string, intro?: string) => (
    <>
      <SectionTitle>{value}</SectionTitle>
      {intro && <p className="sectionLead">{intro}</p>}
    </>
  );
  const homeFaq = faqEntries(faqDocument, "home", lang, terms);
  const questions = homeFaq.map(({ id, question, answer, link }) => ({
    id: `faq-home-${id}`, question,
    answer: <>{answer}{link && <> <GuideAwareLink lang={lang} href={p[link.page] + (link.hash ? "#" + link.hash : "")}>{link.label}</GuideAwareLink></>}</>,
  }));
  const workshopAlt = {
    fr: "Deux pièces de noyer brut dans un cadre à l’atelier",
    en: "Two rough walnut boards in a frame at the workshop",
    ar: "لوحان من خشب الجوز الخام داخل إطار في الورشة",
  }[lang];
  function collectionPhoto(slot: "dining-photo" | "coffee-photo", candidates: Model[], fallback?: Model, path?: string) {
    const preference = display[slot];
    const chosen = candidates.find((m) => m.id === preference?.photo_model_id &&
      m.config.images.some((image) => image.path === preference.photo_path));
    if (chosen && preference?.photo_path) return view(chosen, preference.photo_path);
    return fallback ? view(fallback, path) : undefined;
  }
  const collections = [
    {
      photo: collectionPhoto("dining-photo", dining, clear ?? dining[0], "rive-face.webp"),
      href: p.collection,
      body: t.dining,
      icon: "dining",
    },
    {
      photo: collectionPhoto("coffee-photo", coffee, round ?? coffee[0]),
      href: p.coffee,
      body: t.coffee,
      icon: "coffee",
    },
  ] as const;
  const collectionPhotos = collections.filter(({ photo }) => Boolean(photo));
  return (
    <div className="homePage">
      <section className="homePhotoHero" id="accueil">
        <div className="wrap homePhotoHeroInner">
          <div className="homePhotoHeroCopy">
            <h1><span className="sectionHighlight">{revision.hero.title}</span></h1>
          </div>
          <div className="homeHeroVisual">
              <Image
                src={heroPhoto ? "/media/" + heroPhoto.path : workshopPhotos[0]}
                alt={heroPhoto?.alt ?? workshopAlt}
                className="homePhotoHeroImage"
                fill
                sizes="(max-width: 760px) 90vw, 55vw"
                quality={85}
                loading="eager"
                fetchPriority="high"
              />
          </div>
          <div className="homeHeroContext">
            <p className="homeHeroIntro">{revision.hero.intro}</p>
            <div className="homePhotoHeroActions">
              <SplitAction href={p.collection} lang={lang}>
                {revision.hero.primary}
              </SplitAction>
              <EditorialLink href={p.coffee} lang={lang}>
                {revision.hero.secondary}
              </EditorialLink>
            </div>
          </div>
          {finishedPlate && (
            <div className="homeHeroDetail">
              <Picture photo={finishedPlate} sizes="(max-width:760px) 0px, 486px" />
            </div>
          )}
        </div>
      </section>
      <section className="wrap section homeCollections" id="collections">
        <div className={collectionPhotos.length ? "homeCollectionIndex" : "homeCollectionIndex withoutPhoto"}>
          <div className="homeCollectionHeading">
            {title(t.collections, t.sectionIntros.collections)}
          </div>
          {collectionPhotos.length > 0 && (
            <div className="homeCollectionStage" data-photo-count={collectionPhotos.length}>
            {collectionPhotos.map(({ photo, href, icon }) => photo && (
              <div className="homeCollectionStagePhoto" data-collection={icon} key={href}>
                <Picture photo={photo} sizes="(max-width: 760px) 90vw, 55vw" />
              </div>
            ))}
            </div>
          )}
          <div className="homeCollectionChoices">
            {collections.map(({ href, body, icon }) => {
              const [name] = splitCopy(body);
              return (
                <a className="homeCollectionChoice" data-collection={icon} href={href} key={href}>
                  <h3><span>{name}</span><UiIcon kind="out" lang={lang} /></h3>
                </a>
              );
            })}
          </div>
        </div>
      </section>
      {selection.length > 0 && (
        <section className="wrap section selectionSection" id="materiaux">
          {title(
            revision.selection,
            selection.length === 6
              ? revision.selectionIntro
              : undefined,
          )}
          <div className="modelGrid reviewCardGrid homeSelectionGrid">
            {selection.map((m) => (
              <ModelReviewCard
                key={m.id}
                m={m}
                lang={lang}
                showPrice={false}
                photo={m.slug === "rive-transparente" ? view(m, "rive-face.webp") : undefined}
                focus={m.slug === "riviere-fumee" ? "50% 85%" : m.slug === "rive-transparente" ? "50% 35%" : m.slug === "bords-naturels" ? "50% 50%" : "50% 55%"}
                sizes="(max-width:760px) 90vw, 58vw"
              />
            ))}
          </div>
        </section>
      )}
      <section className="wrap section homeWorkshop" id="atelier">
        <div
          className="homeWorkshopRail"
          role="region"
          aria-label={revision.workshop.galleryLabel}
        >
          {workshopPhotos.map((src, index) => (
            <div
              className="homeWorkshopPhoto"
              key={typeof src === "string" ? src : src.src}
            >
              <Image
                src={src}
                alt={revision.workshop.photos[index]}
                fill
                sizes="(max-width: 760px) 50vw, (max-width: 1440px) 30vw, 420px"
              />
            </div>
          ))}
        </div>
        <div className="homeWorkshopText">
          <SectionTitle>{revision.workshop.title}</SectionTitle>
          <div className="homeWorkshopDetails">
            <p className="sectionLead">{revision.workshop.body}</p>
            <EditorialLink href={p.workshop} lang={lang}>
              {revision.workshop.action}
            </EditorialLink>
          </div>
        </div>
      </section>
      <section className="section homeOrder" id="etapes">
        <div className="wrap">
          {title(revision.order.title, revision.order.intro)}
          <div className="homeOrderLayout">
            <div className="homeOrderPhotos">
              <div className="homeOrderPhoto">
                <Image
                  src="/photos/atelier.webp"
                  alt={workshopAlt}
                  fill
                  sizes="(max-width:760px) 54vw, (max-width:1440px) 25vw, 360px"
                />
              </div>
              {finishedPlate && (
                <div className="homeOrderPhoto">
                  <Picture
                    photo={finishedPlate}
                    sizes="(max-width:760px) 32vw, (max-width:1440px) 16vw, 230px"
                  />
                </div>
              )}
            </div>
            <div className="homeOrderCopy">
              <ol className="homeOrderSteps" role="list">
                {[
                  revision.order.choose,
                  revision.order.quote,
                  revision.order.making,
                  revision.order.receive,
                ].map((step, index) => {
                  const [head, body] = splitCopy(step);
                  return (
                    <li key={head}>
                      <span
                        className="homeOrderNumber"
                        aria-hidden="true"
                        dir="ltr"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>{head}</h3>
                        <p>{conditionText(body, lang, terms)}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <EditorialLink href={p.delivery} lang={lang}>
                {revision.order.action}
              </EditorialLink>
            </div>
          </div>
        </div>
      </section>
      <ClientStories lang={lang} stories={stories} models={allModels} />
      <section className="wrap section homeGuides" id="guides">
        <header className="homeRevisionHead homeGuidesHead">
          <div>{title(revision.guides.title, revision.guides.intro)}</div>
          <EditorialLink href={p.guides} lang={lang}>
            {revision.guides.all}
          </EditorialLink>
        </header>
        <div className="guideCardGrid">
          {featuredGuides.map((guide) => (
            <GuideCard
              key={guide.id}
              lang={lang}
              {...guideCardData(guide)}
              visual={guide.kind ? guideVisual(models, lang, guide.kind, true) : undefined}
            />
          ))}
        </div>
      </section>
      <ReviewFaq
        heading={title(t.faq, t.sectionIntros.faq)}
        photo={reviewPhoto(models, lang, "bords-naturels.webp")}
        entries={questions}
        missingAnchors={historicFaqAnchors.home.filter((id) => !homeFaq.some((entry) => entry.id === id)).map((id) => `faq-home-${id}`)}
      />
      <ReviewBanner
        id="projet"
        title={title(t.project)}
        intro={t.projectIntro}
        photo={reviewPhoto(models, lang, "rive-detail.webp")}
        actions={
          <>
            <ReviewBannerLink href={p.project} lang={lang}>
              {t.projectLink}
            </ReviewBannerLink>
            <ReviewBannerLink
              href="#collections"
              lang={lang}
              variant="secondary"
            >
              {t.back}
            </ReviewBannerLink>
          </>
        }
      />
    </div>
  );
}
