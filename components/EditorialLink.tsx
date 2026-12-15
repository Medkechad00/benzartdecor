import { PublicLink } from "./PublicLink";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { Language } from "@/lib/languages";
import { UiIcon } from "./BrandIcons";

export function EditorialLink({
  href,
  lang,
  children,
  direction = "out",
  className,
  ...anchor
}: Omit<ComponentPropsWithoutRef<"a">, "href" | "children" | "lang"> & {
  href: string;
  lang: Language;
  children: ReactNode;
  direction?: "out" | "end";
}) {
  return (
    <PublicLink {...anchor} className={className ? `editorialLink ${className}` : "editorialLink"} href={href}>
      <span>{children}</span>
      <UiIcon kind={direction} lang={lang} />
    </PublicLink>
  );
}
