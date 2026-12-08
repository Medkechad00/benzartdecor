"use client";

import type { ComponentProps } from "react";
import { paths, type Language } from "@/lib/languages";
import { useRoutes } from "./LocaleNavigation";
import { EditorialLink } from "./EditorialLink";

export function useGuideHref(lang: Language, href: string) {
  const routes = useRoutes();
  const path = href.split("#", 1)[0];
  if (path.startsWith(paths[lang].guides) && path !== paths[lang].guides &&
      !routes.some((route) => route.links[lang] === path)) return undefined;
  return href;
}

export function GuideAwareLink(props: ComponentProps<typeof EditorialLink>) {
  const href = useGuideHref(props.lang, props.href);
  return href ? <EditorialLink {...props} href={href} /> : null;
}
