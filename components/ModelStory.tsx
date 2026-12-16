import type { Model } from "@/lib/domain";
import type { Language } from "@/lib/languages";
import { productStoryCopy } from "@/lib/product-detail-copy";
import { photoAlt } from "@/lib/words";
import { EditorialPhoto } from "./EditorialGuide";
import { EditorialLink } from "./EditorialLink";
import { SectionTitle } from "./Site";

/** Commercial UUIDs deliberately exclude the separate private preparation. */
export function ModelStory({ model, lang }: { model: Model; lang: Language }) {
  const kind = model.id === "e6a09852-d95d-48ee-a55a-43bb0d6051d9" ? "rive"
    : model.id === "4bd7b8f1-7839-430d-ac75-ace4b66e8ab7" ? "ronde" : null;
  if (!kind || model.status !== "publie") return null;
  const copy = productStoryCopy[lang][kind];
  const index = kind === "rive" ? Math.max(0, model.config.images.findIndex((photo) => photo.path === "rive-detail.webp")) : 0;
  const photo = model.config.images[index];
  function prose(text: string) {
    if (lang !== "ar") return text;
    return text.split(/(Rive transparente|Ronde fumée|220 × 85 × 75|70|47)/g).map((part, i) =>
      i % 2 ? <bdi dir="ltr" key={i}>{part}</bdi> : part);
  }
  return <section className="modelEditorialStory" id={kind === "rive" ? "plateau-en-photos" : "devant-le-canape"}>
    <SectionTitle>{prose(copy.title)}</SectionTitle>
    <div className="modelStoryContent">
      {photo && <EditorialPhoto src={"/media/" + photo.path} alt={photoAlt(model, index, lang)}
        focus={kind === "rive" ? "50% 55%" : "50% 65%"} sizes="(max-width:760px) 90vw, (max-width:1440px) 46vw, 640px" />}
      <div className="modelStoryCopy">
        {copy.paragraphs.map((paragraph) => <p key={paragraph}>{prose(paragraph)}</p>)}
        <EditorialLink lang={lang} href={kind === "rive" ? "#galerie" : "#configuration"}>{copy.action}</EditorialLink>
      </div>
    </div>
  </section>;
}
