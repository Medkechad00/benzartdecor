import { test, expect } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ClientStories } from "@/components/ClientStories";
import type { Review, Story } from "@/lib/client-stories";
import copy from "@/lib/home-copy.json";

for (const lang of ["fr", "en", "ar"] as const) {
  test(`Aperçu local du témoignage · ${lang}`, async ({ page }) => {
    const t = copy[lang];
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(lang === "fr" ? "/" : "/" + lang + "/");
      const preview = page.locator(".orderSection + #chez-nos-clients");
      await expect(preview.locator("h2")).toHaveText(t.clients);
      await expect(preview.locator(".previewLabel")).toHaveText(t.demoPreview);
      await expect(preview.locator("h3")).toHaveText("Rivière fumée");
      await expect(preview.locator(".reviewSlot")).toHaveText(t.reviewSlot);
      await expect(preview.locator("a, blockquote, q, cite")).toHaveCount(0);
      await expect(
        page.locator("#chez-nos-clients + .guideShelf h2"),
      ).toHaveText(t.guides);
      const photo = preview.locator("img");
      await photo.scrollIntoViewIfNeeded();
      expect(
        await photo.evaluate(async (img) => {
          if (!(img instanceof HTMLImageElement)) return false;
          await img.decode();
          return (
            img.naturalWidth > 0 &&
            img.alt.length > 0 &&
            img.currentSrc.includes("riviere-fumee.webp")
          );
        }),
      ).toBe(true);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  });
}

test("Publication éditoriale · brouillon, projet seul, avis indépendant et avis associé", () => {
  const text = {
    title: "TITRE_TEST",
    description: "DESCRIPTION_TEST",
    alt: "ALT_TEST",
  };
  const story: Story = {
    id: "test",
    slug: "test",
    published: true,
    model: "MODELE_TEST",
    dimensions: "",
    image: "/test.webp",
    copy: { fr: text, en: text, ar: text },
  };
  const review: Review = {
    published: true,
    original: "TEXTE_SOURCE_TEST",
    language: "fr",
    google: "https://example.test/",
  };
  const render = (stories: Story[], reviews: Review[]) =>
    renderToStaticMarkup(
      createElement(ClientStories, { lang: "fr", stories, reviews }),
    );
  expect(render([], [])).toBe("");
  expect(
    render([{ ...story, published: false }], [{ ...review, published: false }]),
  ).toBe("");
  const project = render([story], []);
  expect(project).toContain(text.title);
  expect(project).toContain("/realisations/test/");
  expect(project).not.toContain("blockquote");
  const independent = render([], [review]);
  expect(independent).toContain("Avis de nos clients");
  expect(independent).toContain(review.original);
  expect(independent).not.toContain("/realisations/");
  const linked = render([story], [{ ...review, storyId: story.id }]);
  expect(linked).toMatch(
    /<article>[\s\S]*<blockquote>[\s\S]*<\/blockquote><\/article>/,
  );
  expect(linked).not.toContain("Avis de nos clients");
  expect(linked).not.toContain(copy.fr.demoPreview);
});
