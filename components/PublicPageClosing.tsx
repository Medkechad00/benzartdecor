import type { Language } from "@/lib/languages";
import { EditorialLink } from "./EditorialLink";
import { SectionTitle } from "./Site";
import { SplitAction } from "./component-review/Preview";

type Action = { href: string; label: string };

export function PublicPageClosing({
  lang,
  title,
  text,
  action,
  secondary,
  emphasis = true,
}: {
  lang: Language;
  title: string;
  text: string;
  action: Action;
  secondary?: Action;
  emphasis?: boolean;
}) {
  return (
    <section className="publicClosing">
      <SectionTitle>{title}</SectionTitle>
      <div>
        <p>{text}</p>
        <div className="publicEditorialActions">
          {emphasis ? (
            <SplitAction href={action.href} lang={lang}>
              {action.label}
            </SplitAction>
          ) : (
            <EditorialLink href={action.href} lang={lang}>
              {action.label}
            </EditorialLink>
          )}
          {secondary && (
            <EditorialLink href={secondary.href} lang={lang}>
              {secondary.label}
            </EditorialLink>
          )}
        </div>
      </div>
    </section>
  );
}
