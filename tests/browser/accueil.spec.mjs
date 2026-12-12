import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`Accueil à ${width} px · cadrage, collections et navigation`, async ({ page }) => {
    const height = width === 390 ? 844 : 900;
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--public-header-height").trim() !== "");
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator(".homePhotoHero");
    const title = hero.getByRole("heading", { level: 1 });
    await expect(title).toHaveText("Tables sur mesure en noyer massif");
    const photo = hero.locator(".homeHeroVisual");
    await expect(photo.locator("img")).toHaveAttribute("src", /home-hero/);
    await photo.locator("img").evaluate(image => image.decode());
    const action = hero.getByRole("link", { name: "Voir les tables à manger" });
    await expect(action).toHaveAttribute("href", "/tables-a-manger/");
    await expect(hero.getByRole("link", { name: "Voir les tables basses" })).toHaveAttribute("href", "/tables-basses/");
    const frame = await photo.boundingBox();
    const heading = await title.boundingBox();
    if (width === 390) {
      expect(frame.y).toBeGreaterThanOrEqual(heading.y + heading.height);
      const intro = await hero.locator(".homeHeroIntro").boundingBox();
      expect(intro.y).toBeGreaterThanOrEqual(frame.y + frame.height);
      expect(intro.y - frame.y - frame.height).toBeLessThan(32);
      expect(frame.height).toBeGreaterThan(280);
      expect((await action.boundingBox()).y).toBeGreaterThan(intro.y);
    } else {
      expect(frame.x + frame.width).toBeLessThanOrEqual(heading.x);
    }
    await expect(page.locator("#collections h3")).toHaveText(["Tables à manger", "Tables basses"]);
    const collections = page.locator(".homeCollectionChoice");
    await expect(collections.nth(0)).toHaveAttribute("href", "/tables-a-manger/");
    await expect(collections.nth(1)).toHaveAttribute("href", "/tables-basses/");
    await expect(page.locator(".homeCollectionStagePhoto img")).toHaveCount(2);
    await expect(page.locator(".homeWorkshop h2")).toHaveText("Dans notre atelier à Marrakech");
    await expect(page.locator(".homeWorkshop .editorialLink")).toHaveAttribute("href", "/atelier-et-commande/");

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Aller au contenu" });
    await expect(skip).toBeFocused();
    await skip.press("Enter");
    await page.keyboard.press("Tab");
    await expect(action).toBeFocused();
    await expect(action).toHaveCSS("outline-style", "solid");
    const question = page.locator(".reviewFaqQuestions summary").first();
    const details = question.locator("..");
    const answer = details.locator("p");
    await expect(answer).toBeVisible();
    await question.focus();
    await question.press("Space");
    await expect(answer).toBeHidden();
    await question.press("Enter");
    await expect(answer).toBeVisible();
    const project = page.locator("#projet");
    await expect(project.getByRole("link", { name: "Présenter mon projet" })).toHaveAttribute("href", "/projet-sur-mesure/");
    await project.getByRole("link", { name: "Revoir les collections" }).click();
    await expect(page).toHaveURL(/\/#collections$/);
    await expect(page.locator("#collections h2")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
