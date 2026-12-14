import { PublicLink } from "../PublicLink";
import Image from "next/image";
import { DeferredPublicImage } from "../DeferredPublicImage";
import { useId, type CSSProperties, type ReactNode } from "react";
import type { Photo } from "@/lib/domain";
import type { Language } from "@/lib/languages";
import { UiIcon } from "../BrandIcons";
import { EditorialLink } from "../EditorialLink";

type SplitTone = "light" | "dark";
export type SplitVariant = "primary" | "secondary";

export function SplitLabel({
  children,
  lang,
  tone = "light",
  variant = "primary",
  labelId,
}: {
  children: ReactNode;
  lang: Language;
  tone?: SplitTone;
  variant?: SplitVariant;
  labelId?: string;
}) {
  return (
    <span className="publicActionLabel" data-tone={tone} data-variant={variant}>
      <span id={labelId}>
        {children}
      </span>
      <UiIcon kind="out" lang={lang} />
    </span>
  );
}

export function SplitAction({
  href,
  children,
  lang,
  tone,
  variant,
  className,
}: {
  href: string;
  children: ReactNode;
  lang: Language;
  tone?: SplitTone;
  variant?: SplitVariant;
  className?: string;
}) {
  return (
    <PublicLink
      href={href}
      className={className ? `reviewAction ${className}` : "reviewAction"}
    >
      <SplitLabel lang={lang} tone={tone} variant={variant}>
        {children}
      </SplitLabel>
    </PublicLink>
  );
}

export function ReviewCard({
  href,
  title,
  action,
  lang,
  photo,
  priority = false,
  sizes = "(max-width: 440px) 90vw, (max-width: 760px) 45vw, (max-width: 1440px) 30vw, 420px",
  focus,
  className,
  detail,
  deferUntilCritical = false,
}: {
  href: string;
  title: string;
  action: string;
  lang: Language;
  photo?: Photo;
  priority?: boolean;
  sizes?: string;
  focus?: string;
  className?: string;
  detail?: string | null;
  deferUntilCritical?: boolean;
}) {
  const id = useId();
  const CardImage = deferUntilCritical ? DeferredPublicImage : Image;
  return (
    <article
      className={className ? `reviewCard ${className}` : "reviewCard"}
      style={focus ? ({ "--review-focus": focus } as CSSProperties) : undefined}
    >
      <PublicLink className="reviewCardVisual" href={href} aria-labelledby={`${id}-title`}>
        {photo && (
          <CardImage
            className="reviewCardPhoto"
            src={"/media/" + photo.path}
            alt={photo.alt}
            fill
            sizes={sizes}
            quality={75}
            preload={priority}
            data-public-critical-image={priority || undefined}
          />
        )}
      </PublicLink>
      <div className="reviewCardCopy">
        <h3 id={`${id}-title`}>
          <bdi>{title}</bdi>
        </h3>
        <EditorialLink href={href} lang={lang}>
          {action}
        </EditorialLink>
        {detail && <p className="reviewCardDetail">{detail}</p>}
      </div>
    </article>
  );
}
