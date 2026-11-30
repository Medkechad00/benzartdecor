import { paths, type Language } from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
import home from "@/lib/home-copy.json";
export function GuideIndex({ lang }: { lang: Language }) {
  const t = labels[lang];
  return (
    <div className="wrap section guideShelf">
      <h1>{home[lang].guides}</h1>
      {(["budget", "guide", "material", "coffeeGuide"] as const).map((k) => (
        <a key={k} href={paths[lang][k]}>
          <h2>{t[k]}</h2> {lang === "ar" ? "↖" : "↗"}
        </a>
      ))}
    </div>
  );
}
