import type { ReactNode } from "react";
import type { Language } from "@/lib/languages";
import quoteCopy from "@/lib/quote-guide-copy.json";
import { publishedGuides } from "@/lib/guide-data";
import { guideUrl } from "@/lib/guide-content";
import { EditorialLink } from "./EditorialLink";

/** Never advertise a draft or a missing translation. */
export async function QuoteGuideLink({ lang, children }: { lang: Language; children: ReactNode }) {
  const guide = (await publishedGuides()).find((row) => row.language === lang && row.slug === quoteCopy[lang].slug);
  return guide ? <EditorialLink href={guideUrl(lang, guide.slug)} lang={lang}>{children}</EditorialLink> : null;
}
