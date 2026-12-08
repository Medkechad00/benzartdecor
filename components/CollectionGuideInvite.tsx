import type { Language } from "@/lib/languages";
import { guideUrl } from "@/lib/guide-content";
import { publishedGuides } from "@/lib/guide-data";
import { EditorialLink } from "./EditorialLink";

export async function CollectionGuideInvite({
  lang,
  dining,
}: {
  lang: Language;
  dining: boolean;
}) {
  const guide = (await publishedGuides()).find((row) => row.language === lang && (dining ? row.dining : row.coffee));
  if (!guide) return null;
  const copy = guide.content.invitation ?? { intro: guide.content.summary, action: guide.content.title };
  return (
    <aside className="noteBlock collectionGuideInvite">
      <p>{copy.intro}</p>
      <EditorialLink href={guideUrl(lang, guide.slug)} lang={lang}>
        {copy.action}
      </EditorialLink>
    </aside>
  );
}
