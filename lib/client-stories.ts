import type { Language } from "./languages";
import { paths } from "./languages";
// Le dossier éditorial contient exclusivement des photos et citations autorisées.
type Copy = { title: string; description: string; alt: string };
export type Story = {
  id: string;
  slug: string;
  published: boolean;
  model: string;
  dimensions: string;
  city?: string;
  image: string;
  copy: Record<Language, Copy>;
};
export type Review = {
  published: boolean;
  original: string;
  language: Language;
  google: string;
  storyId?: string;
  translation?: Partial<Record<Language, string>>;
};
export const stories: Story[] = [];
export const reviews: Review[] = [];
export const publishedStories = stories.filter((s) => s.published);
export const storyPath = (s: Story, lang: Language) =>
  paths[lang].projects + s.slug + "/";
