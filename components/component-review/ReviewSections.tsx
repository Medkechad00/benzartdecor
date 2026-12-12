import Image from "next/image";
import type { ReactNode } from "react";
import type { Model, Photo } from "@/lib/domain";
import type { Language } from "@/lib/languages";
import { photoAlt } from "@/lib/words";
import { SplitAction, type SplitVariant } from "./Preview";
import { FaqSummary } from "../FaqSummary";

export function reviewPhoto(
  models: Model[],
  lang: Language,
  preferred: string,
): Photo | undefined {
  const model =
    models.find((item) =>
      item.config.images.some((photo) => photo.path === preferred),
    ) ?? models.find((item) => item.config.images.length);
  if (!model) return undefined;
  const index = Math.max(
    0,
    model.config.images.findIndex((photo) => photo.path === preferred),
  );
  return { ...model.config.images[index], alt: photoAlt(model, index, lang) };
}

export function ReviewFaq({
  heading,
  photo,
  entries,
  missingAnchors = [],
}: {
  heading: ReactNode;
  photo: { src: string; alt: string };
  entries: { id?: string; question: string; answer: ReactNode }[];
  missingAnchors?: string[];
}) {
  if (!entries.length) return <div id="faq">{missingAnchors.map((id) => <span id={id} key={id} />)}</div>;
  return (
    <section className="wrap section reviewFaq" id="faq" data-faq-journey="home">
      {missingAnchors.map((id) => <span id={id} key={id} />)}
      <div className="reviewFaqHeading">{heading}</div>
      <div className="reviewFaqPhoto">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(max-width: 760px) calc(100vw - max(2.5rem, 9.6vw)), (max-width: 1440px) 45.31vw, 653px"
        />
      </div>
      <div className="reviewFaqQuestions">
        {entries.map(({ id, question, answer }, i) => (
          <details key={id ?? question} id={id} name="benzart-review-faq" open={i === 0}>
            <FaqSummary>{question}</FaqSummary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ReviewBanner({
  id,
  title,
  intro,
  photo,
  actions,
}: {
  id?: string;
  title?: ReactNode;
  intro?: ReactNode;
  photo?: Photo;
  actions: ReactNode;
}) {
  return (
    <section className="reviewBanner" id={id}>
      <Image
        src={photo ? "/media/" + photo.path : "/photos/atelier.webp"}
        alt=""
        fill
        sizes="100vw"
      />
      <div className="wrap reviewBannerGrid">
        {(title || intro) && (
          <div className="reviewBannerCopy">
            {title}
            {intro && <p>{intro}</p>}
          </div>
        )}
        <div className="reviewBannerActions">{actions}</div>
      </div>
    </section>
  );
}

export function ReviewBannerLink({
  href,
  lang,
  children,
  variant,
}: {
  href: string;
  lang: Language;
  children: ReactNode;
  variant?: SplitVariant;
}) {
  return (
    <SplitAction href={href} lang={lang} tone="dark" variant={variant}>
      {children}
    </SplitAction>
  );
}
