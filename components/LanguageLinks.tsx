import {
  languages,
  languageNames,
  paths,
  type Language,
  type Equivalent,
} from "@/lib/languages";
export function LanguageLinks({
  lang = "fr",
  page,
}: {
  lang?: Language;
  page: Equivalent;
}) {
  return (
    <nav
      className="languageLinks"
      aria-label={{ fr: "Langue", en: "Language", ar: "اللغة" }[lang]}
    >
      {languages.map((l) => (
        <a
          key={l}
          lang={l}
          hrefLang={l}
          href={paths[l][page]}
          aria-current={l === lang ? "page" : undefined}
        >
          {languageNames[l]}
        </a>
      ))}
    </nav>
  );
}
