import { paths, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import { publicPageCopy } from "@/lib/public-page-copy";
import { EditorialLink } from "./EditorialLink";
import { SplitAction } from "./component-review/Preview";

export function MissingPage({ lang }: { lang: Language }) {
  const copy = publicPageCopy[lang].missing;
  const routes = paths[lang];
  return (
    <section className="wrap publicEditorial publicMissing">
      <div>
        <h1>
          <span className="sectionHighlight">{copy.title}</span>
        </h1>
        <p className="sectionLead">{copy.intro}</p>
        <div className="publicEditorialActions">
          <SplitAction href={routes.home} lang={lang}>
            {copy.home}
          </SplitAction>
          <EditorialLink href={routes.collection} lang={lang}>
            {copy.collections}
          </EditorialLink>
          <EditorialLink href={routes.coffee} lang={lang}>
            {nav[lang].coffee}
          </EditorialLink>
        </div>
      </div>
    </section>
  );
}
