import { z } from "zod";
import { languages, paths, type Language, type Links } from "./languages";

export const storySchema = z.object({
  id: z.uuid(),
  version: z.number().int().nonnegative(),
  model_id: z.uuid().nullable(),
  language: z.enum(languages),
  original: z.string().max(3500),
  translations: z.partialRecord(z.enum(languages), z.string().max(3500)),
  first_name: z.string().trim().max(80),
  city: z.string().trim().max(100),
  dimensions: z.string().trim().max(120),
  photos: z.array(z.uuid()),
  consent: z.boolean(),
  published: z.boolean(),
});
export type StoryInput = z.infer<typeof storySchema>;
export type Story = StoryInput & { model_name: string };
export function newStory(id: string): Story {
  return {
    id,
    version: 0,
    model_id: null,
    model_name: "",
    language: "fr",
    original: "",
    translations: {},
    first_name: "",
    city: "",
    dimensions: "",
    photos: [],
    consent: false,
    published: false,
  };
}
export const storyPath = (s: Pick<Story, "id">, lang: Language) =>
  paths[lang].projects + s.id + "/";
export function storyLinks(story: Story, lang: Language): Links {
  const available = languages.filter(
    (locale) => story.language === locale || story.translations[locale]?.trim(),
  );
  // A page that shows only the original quote has no translated equivalents.
  return Object.fromEntries(
    (available.includes(lang) ? available : [lang]).map((locale) => [
      locale,
      storyPath(story, locale),
    ]),
  );
}
export function storyDescription(story: Story, lang: Language) {
  const quote =
    story.language === lang ? story.original : story.translations[lang];
  return (
    quote?.trim() ||
    {
      fr: "Découvrez la table installée et lisez le témoignage dans sa langue d’origine.",
      en: "See the table in its home and read the testimonial in its original language.",
      ar: "شاهد الطاولة بعد تركيبها في المنزل واقرأ الشهادة بلغتها الأصلية.",
    }[lang]
  ).slice(0, 165);
}
export const storyTitle = (s: Story, lang: Language) =>
  ({
    fr: "Chez nos clients",
    en: "In our clients’ homes",
    ar: "طاولاتنا في بيوت أصحابها",
  })[lang] +
  " · " +
  s.model_name;
export function remainingPhotos(count: number) {
  const remaining = 3 - count;
  return remaining === 0
    ? "Les trois places sont occupées. Vous pouvez remplacer une photo."
    : remaining === 1
      ? "Il reste une place. Choisissez une seule photo."
      : "Il reste " +
        remaining +
        " places. Choisissez au maximum " +
        remaining +
        " photos.";
}
