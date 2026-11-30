import { paths, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
export function MissingPage({ lang }: { lang: Language }) {
  const t = nav[lang],
    p = paths[lang];
  return (
    <div className="wrap errorPage">
      <p>404</p>
      <h1>{t.missing}</h1>
      <p>{t.missingIntro}</p>
      <div className="inlineLinks">
        <a href={p.collection}>{t.collection}</a>
        <a href={p.coffee}>{t.coffee}</a>
        <a href={p.home}>{t.home}</a>
      </div>
    </div>
  );
}
