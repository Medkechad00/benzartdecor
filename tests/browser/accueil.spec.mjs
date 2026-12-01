import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`Accueil à ${width} px · cadrage, collections et navigation`, async ({
    page,
  }) => {
    const height = width === 390 ? 844 : 900;
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator(".hero");
    const title = hero.getByRole("heading", { level: 1 });
    await expect(title).toHaveText("Tables en noyer massif sur mesure");
    await expect(
      hero.getByText("Atelier de Marrakech", { exact: true }),
    ).toBeVisible();
    const photo = hero.getByRole("link", {
      name: "Voir le modèle Rive transparente",
    });
    await expect(photo).toHaveAttribute(
      "href",
      "/tables-a-manger/rive-transparente/",
    );
    const action = hero.getByRole("link", { name: "Voir les tables à manger" });
    await expect(action).toHaveAttribute("href", "/tables-a-manger/");
    const frame = await photo.boundingBox();
    const heading = await title.boundingBox();
    if (width === 390) {
      expect(frame.y).toBeGreaterThanOrEqual(heading.y + heading.height);
      const intro = await hero.locator(".homeLede").boundingBox();
      expect(intro.y).toBeGreaterThanOrEqual(heading.y + heading.height);
      expect(frame.y - intro.y - intro.height).toBeLessThan(20);
      expect(
        Math.min(height, frame.y + frame.height) - frame.y,
      ).toBeGreaterThan(280);
      expect((await action.boundingBox()).y).toBeGreaterThanOrEqual(
        frame.y + frame.height,
      );
    } else {
      expect(frame.x).toBeGreaterThanOrEqual(heading.x + heading.width);
    }
    await expect(page.locator("#collections h3")).toHaveText([
      "Tables à manger",
      "Tables basses",
    ]);
    const tiles = page.locator("#collections .collectionTile");
    await expect(tiles.nth(0).locator("img")).toHaveAttribute(
      "src",
      /rive-face/,
    );
    await expect(tiles.nth(1).locator("img")).toHaveAttribute(
      "src",
      /ronde-fumee/,
    );
    await expect(page.locator(".workshop h2")).toHaveText(
      "Dans notre atelier à Marrakech.",
    );
    await expect(page.locator(".workshop .textlink")).toHaveAttribute(
      "href",
      "/atelier-et-commande/",
    );
    const question = page
      .locator("summary")
      .filter({ hasText: "Puis-je commander depuis l’étranger ?" });
    const answer = question.locator("..").locator("p");
    await expect(answer).toContainText("coût et le délai selon la destination");
    await expect(answer).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Aller au contenu" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(photo).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(action).toBeFocused();
    await expect(action).toHaveCSS("outline-style", "solid");
    await question.focus();
    await question.press("Space");
    await expect(answer).toBeHidden();
    await question.press("Enter");
    await expect(answer).toBeVisible();
    const project = page.locator(".projectBand");
    await expect(
      project.getByRole("link", { name: "Présenter mon projet" }),
    ).toHaveAttribute("href", "/projet-sur-mesure/");
    await project.getByRole("link", { name: "Revoir les modèles" }).click();
    await expect(page).toHaveURL(/\/#collections$/);
    await expect(page.locator("#collections h2")).toBeInViewport();
  });
}
