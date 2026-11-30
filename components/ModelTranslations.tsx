import { translationReady, languageNames } from "@/lib/languages";
import type { Model, Config } from "@/lib/domain";
export function ModelTranslations({
  model,
  save,
}: {
  model: Model;
  save: (v: Config["translations"]) => void;
}) {
  return (
    <>
      {(["en", "ar"] as const).map((lang) => {
        const values = model.config.translations?.[lang] ?? {
          title: "",
          description: "",
          wood: "",
          alts: {},
          finishes: {},
        };
        const update = (change: Partial<typeof values>) =>
          save({
            ...model.config.translations,
            [lang]: { ...values, ...change },
          });
        return (
          <fieldset key={lang}>
            <legend>
              {languageNames[lang]} ·{" "}
              {translationReady(model, lang)
                ? "Traduction complète"
                : "Traduction incomplète"}
            </legend>
            <div dir={lang === "ar" ? "rtl" : "ltr"}>
              <label>
                Titre éditorial {lang.toUpperCase()}
                <input
                  lang={lang}
                  value={values.title}
                  maxLength={150}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </label>
              <label>
                Description {lang.toUpperCase()}
                <textarea
                  lang={lang}
                  value={values.description}
                  maxLength={1800}
                  onChange={(e) => update({ description: e.target.value })}
                />
              </label>
              <label>
                Matière {lang.toUpperCase()}
                <input
                  lang={lang}
                  value={values.wood}
                  onChange={(e) => update({ wood: e.target.value })}
                />
              </label>
              {model.config.finishes.map((f) => (
                <label key={f}>
                  Finition {lang.toUpperCase()} · {f}
                  <input
                    lang={lang}
                    value={values.finishes[f] ?? ""}
                    onChange={(e) =>
                      update({
                        finishes: { ...values.finishes, [f]: e.target.value },
                      })
                    }
                  />
                </label>
              ))}
              {model.config.images.map((im, i) => (
                <label key={im.path}>
                  Photo {i + 1} · légende {lang.toUpperCase()}
                  <input
                    lang={lang}
                    maxLength={220}
                    value={values.alts[im.path] ?? ""}
                    onChange={(e) =>
                      update({
                        alts: { ...values.alts, [im.path]: e.target.value },
                      })
                    }
                  />
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </>
  );
}
