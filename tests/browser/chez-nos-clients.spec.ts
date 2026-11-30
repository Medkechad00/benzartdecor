import { test, expect } from "@playwright/test";
import copy from "@/lib/home-copy.json";
for (const lang of ["fr", "en", "ar"] as const) {
  test(
    "Aperçu local et galerie à trois vues · " + lang,
    async ({ browser }) => {
      for (const width of [390, 1440]) {
        const ctx = await browser.newContext({
          viewport: { width, height: width === 390 ? 844 : 900 },
          hasTouch: width === 390,
          isMobile: width === 390,
        });
        try {
          const page = await ctx.newPage();
          await page.goto(
            "http://127.0.0.1:3000/" + (lang === "fr" ? "" : lang + "/"),
          );
          const section = page.locator(".orderSection + #chez-nos-clients");
          await expect(section.locator("h2")).toHaveText(copy[lang].clients);
          await expect(section.locator(".previewLabel")).toHaveText(
            copy[lang].demoPreview,
          );
          await expect(section.locator(".reviewSlot")).toHaveText(
            copy[lang].reviewSlot,
          );
          await expect(section.locator("h3")).toHaveText("Rive transparente");
          await expect(section.locator(".textlink")).toHaveAttribute(
            "href",
            new RegExp("rive-transparente/$"),
          );
          await expect(
            page.locator("#chez-nos-clients + .guideShelf h2"),
          ).toHaveText(copy[lang].guides);
          const options = section.locator(".storyThumbs button"),
            cover = section.locator(".storyCover");
          await expect(options).toHaveCount(3);
          if (width === 1440) {
            await options.first().focus();
            await page.keyboard.press(
              lang === "ar" ? "ArrowLeft" : "ArrowRight",
            );
          } else {
            await cover.scrollIntoViewIfNeeded();
            const box = (await cover.boundingBox())!;
            const y = box.y + box.height / 2,
              x = box.x + box.width / 2,
              delta = lang === "ar" ? 75 : -75;
            const cdp = await ctx.newCDPSession(page);
            for (const [type, offset] of [
              ["touchStart", 0],
              ["touchMove", delta / 2],
              ["touchMove", delta],
              ["touchEnd", delta],
            ] as const)
              await cdp.send("Input.dispatchTouchEvent", {
                type,
                touchPoints: type === "touchEnd" ? [] : [{ x: x + offset, y }],
              });
          }
          await expect(options.nth(1)).toHaveAttribute("aria-pressed", "true");
          await expect(cover).toHaveAttribute("src", /rive-detail/);
          await options.last().click();
          await expect(cover).toHaveAttribute("src", /rive-face/);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBe(width);
        } finally {
          await ctx.close();
        }
      }
    },
  );
}
