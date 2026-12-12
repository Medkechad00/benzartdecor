import { paths, tablePath, translationReady, type Language } from "@/lib/languages";
import { editorialPagesCopy, workshopStudyCopy } from "@/lib/editorial-pages-copy";
import { catalog } from "@/lib/db";
import { referenceOfferText } from "@/lib/starting-offer";
import { deliveryPhoto, workshopPhotos } from "@/lib/editorial-photos";
import { publicPageCopy } from "@/lib/public-page-copy";
import reviewCopy from "@/lib/component-review-copy.json";
import { Crumbs, SectionTitle } from "./Site";
import { EditorialLink } from "./EditorialLink";
import { SplitAction } from "./component-review/Preview";
import { EditorialChapter, EditorialPhoto, EditorialSectionBody, editorialPhotos } from "./EditorialGuide";
import { PurchaseFaqs } from "./PurchaseFaqs";
import styles from "./WorkshopPage.module.css";
import { orderConditions } from "@/lib/order-content-data";
import { conditionText } from "@/lib/order-content";

const mobilePhotoWidth = "calc(100vw - max(2.5rem, 9.6vw))";

export async function WorkshopPage({ lang = "fr" }: { lang?: Language }) {
  const copy = editorialPagesCopy[lang], page = copy.workshop, p = paths[lang], study = workshopStudyCopy[lang];
  const section = (id: string) => page.sections.find((item) => item.id === id)!;
  const [terms, models] = await Promise.all([orderConditions(), catalog()]);
  const linkedSection = (id: string) => {
    const block = section(id);
    return { ...block, paragraphs: block.paragraphs.map((text) => conditionText(text, lang, terms)),
      items: block.items?.map((item) => ({ ...item, text: conditionText(item.text, lang, terms) })) };
  };
  const identity = section("identity"), choices = section("choices");
  const delivery = linkedSection("delivery");
  const model = models.find((item) => item.category === "tables-a-manger" &&
    item.slug === "rive-transparente" && translationReady(item, lang));
  const offer = referenceOfferText(lang, model?.config.startingOffer);
  const modelName = (value: string) => value.split(/(Rive transparente)/).map((part, index) => part === "Rive transparente" ? <bdi key={index}>{part}</bdi> : part);
  const [bandsawAlt, , greenTableAlt] = reviewCopy[lang].homeRevision.workshop.photos;
  const [edgeAlt, clearAlt] = {
    fr: ["Le veinage du noyer rejoint la rive transparente du plateau fini", "Table Rive transparente fabriquée par Benzart Decor, photographiée avec ses chaises"],
    en: ["Walnut grain meeting the clear resin edge of a finished tabletop", "Rive transparente table made by Benzart Decor, photographed with chairs"],
    ar: ["عروق الجوز تلتقي بحافة الراتنج الشفاف في السطح المكتمل", "طاولة Rive transparente من صنع Benzart Decor مصوّرة مع الكراسي"],
  }[lang];
  return <article className={`wrap editorialPage workshopPage ${styles.page}`}>
    <header className={styles.opening}>
      <Crumbs lang={lang} items={[[page.label]]} />
      <h1><span className="sectionHighlight">{page.title}</span></h1>
      <div className={styles.openingGrid}>
        <EditorialPhoto src={workshopPhotos.bandsaw} alt={bandsawAlt} fetchPriority="high" className={styles.rawPhoto}
          focus="50% 40%" sizes={`(max-width: 760px) ${mobilePhotoWidth}, (max-width: 1440px) 57.6vw, 831px`} />
        <div className={styles.note}>
          <p>{study.openingNote}</p>
          <EditorialLink lang={lang} href="#order">{study.orderAction}</EditorialLink>
        </div>
      </div>
    </header>
    <section className={styles.study} id="matieres" aria-labelledby="workshop-piece-heading">
      <SectionTitle id="workshop-piece-heading">{modelName(study.pieceTitle)}</SectionTitle>
      <div className={styles.views}>
        <EditorialPhoto src={editorialPhotos.clear} alt={clearAlt} focus="50% 58%" className={styles.whole} sizes="(max-width:760px) 90vw, 57vw" />
        <EditorialPhoto src={editorialPhotos.edge} alt={edgeAlt} focus="50% 62%" className={styles.detail} sizes="(max-width:760px) 122vw, 41vw" />
      </div>
      <div className={styles.caption}>
        <h3><bdi>Rive transparente</bdi></h3>
        <div>
          <p>{study.pieceObservation}</p>
          <p>{study.pieceVariation}</p>
          {offer && <p className="editorialOffer">{offer}</p>}
        </div>
        {model && <EditorialLink lang={lang} href={tablePath(model, lang)}>{modelName(study.modelAction)}</EditorialLink>}
      </div>
    </section>
    <EditorialChapter section={identity} />
    <section className={`workshopChoices ${styles.choices}`} id={choices.id}>
      <div className={styles.choicesCopy}>
        <SectionTitle>{choices.title}</SectionTitle>
        <EditorialSectionBody section={choices} />
      </div>
      <EditorialPhoto src={workshopPhotos.greenTable} alt={greenTableAlt} className={styles.choicesPhoto}
        focus="50% 54%" sizes={`(max-width: 760px) ${mobilePhotoWidth}, (max-width: 1440px) 37.96vw, 547px`} />
    </section>
    <EditorialChapter section={linkedSection("order")} className="workshopOrder" />
    <div id="livraison">
      <section className={`editorialChapter ${styles.deliveryChapter}`} id={delivery.id}>
        <SectionTitle>{delivery.title}</SectionTitle>
        <div className="editorialChapterCopy">
          <EditorialSectionBody section={delivery} />
          <EditorialLink lang={lang} href={p.delivery}>{copy.ui.deliveryAction}</EditorialLink>
        </div>
        <EditorialPhoto src={deliveryPhoto} alt={publicPageCopy[lang].delivery.photoAlt} className={styles.deliveryPhoto}
          focus="47% 50%" sizes={`(max-width: 760px) ${mobilePhotoWidth}, (max-width: 1440px) 30.69vw, 442px`} />
      </section>
    </div>
    <PurchaseFaqs lang={lang} journey="workshop" />
    <section className="editorialNext"><SectionTitle>{page.next.title}</SectionTitle><div><p>{page.next.text}</p><SplitAction lang={lang} href={p.project}>{page.next.action}</SplitAction></div></section>
  </article>;
}
