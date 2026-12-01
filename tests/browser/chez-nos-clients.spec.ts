import { test, expect, type Locator, type Page } from "@playwright/test";
import copy from "@/lib/home-copy.json";
import { paths } from "@/lib/languages";

const labels = {
  fr: ["Témoignages de démonstration", "Précédent", "Suivant"],
  en: ["Demo testimonials", "Previous", "Next"],
  ar: ["آراء تجريبية", "السابق", "التالي"],
};
const darija =
  "الصالون عندنا شوية ضيق، وكنت محتارة فالقطر. قست البلاصة قدّام الكنبة، ودابا حتى ملي كنحلّ البالكون كيبقى ليا فين ندوز.";
const rive =
  "Sur la photo, je n’arrivais pas bien à imaginer la partie transparente.";
const bords = "On tenait à garder nos chaises avec accoudoirs.";

async function arrowPointsRight(button: Locator) {
  return button.locator("svg path").evaluate((el) => {
    const path = el as SVGPathElement;
    const matrix = path.getScreenCTM()!;
    return (
      path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(matrix)
        .x > path.getPointAtLength(0).matrixTransform(matrix).x
    );
  });
}

async function swipePhoto(page: Page, cover: Locator, rtl: boolean) {
  await cover.scrollIntoViewIfNeeded();
  const box = (await cover.boundingBox())!;
  const y = box.y + box.height / 2,
    x = box.x + box.width / 2,
    delta = rtl ? 75 : -75;
  const cdp = await page.context().newCDPSession(page);
  try {
    for (const [type, offset] of [
      ["touchStart", 0],
      ["touchMove", delta / 2],
      ["touchMove", delta],
      ["touchEnd", delta],
    ] as const) {
      await cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + offset, y }],
      });
    }
  } finally {
    await cdp.detach();
  }
}

for (const lang of ["fr", "en", "ar"] as const) {
  test(
    "Trois projets, photos et originaux indépendants · " + lang,
    async ({ browser }) => {
      for (const width of [390, 1440]) {
        const mobile = width === 390,
          rtl = lang === "ar";
        const ctx = await browser.newContext({
          viewport: { width, height: mobile ? 844 : 900 },
          hasTouch: mobile,
          isMobile: mobile,
        });
        try {
          const page = await ctx.newPage();
          await page.goto("http://127.0.0.1:3000" + paths[lang].home);
          const section = page.locator(".orderSection + #chez-nos-clients");
          const heading = section.locator("h3"),
            counter = section.locator(".projectNav span");
          const previous = section.getByRole("button", {
            name: labels[lang][1],
            exact: true,
          });
          const next = section.getByRole("button", {
            name: labels[lang][2],
            exact: true,
          });
          const cover = section.locator(".storyCover"),
            thumbs = section.locator(".storyThumbs button");
          const quote = section.locator("blockquote"),
            original = section.locator("details p");
          const link = section.getByRole("link", {
            name: new RegExp(copy[lang].view),
          });
          await expect(section.locator("h2")).toHaveText(copy[lang].clients);
          await expect(section.locator("header .previewLabel")).toHaveText(
            labels[lang][0],
          );
          await expect(
            page.locator("#chez-nos-clients + .guideShelf h2"),
          ).toHaveText(copy[lang].guides);
          await expect(section.locator("figcaption")).toHaveText(
            copy[lang].cataloguePhoto,
          );
          await expect(heading).toHaveText("Rive transparente");
          await expect(cover).toHaveAttribute(
            "src",
            "/media/rive-transparente.webp",
          );
          await expect(link).toHaveAttribute(
            "href",
            paths[lang].collection + "rive-transparente/",
          );
          await expect(counter).toHaveText("1 / 3");
          await expect(thumbs).toHaveCount(3);
          if (mobile) {
            // Exercise native taps before the synthetic CDP swipe sequence.
            await next.tap();
            await expect(heading).toHaveText("Bords naturels");
            await previous.tap();
            await expect(heading).toHaveText("Rive transparente");
          }
          async function checkText(
            originalLocale: string,
            source: string,
            isOriginal: boolean,
          ) {
            await expect(quote).toHaveAttribute(
              "lang",
              isOriginal ? originalLocale : lang,
            );
            if (isOriginal) {
              await expect(quote).toContainText(source);
              await expect(section.locator("summary")).toHaveCount(0);
            } else {
              await expect(section.locator(".storyTranslation")).toBeVisible();
              await expect(quote).not.toContainText(source);
              await section.locator("summary").click();
              await expect(original).toContainText(source);
              await expect(original).toHaveAttribute("lang", originalLocale);
            }
          }
          await checkText("fr", rive, lang === "fr");
          const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
          if (mobile) await swipePhoto(page, cover, rtl);
          else {
            await thumbs.first().focus();
            await page.keyboard.press(forwardKey);
          }
          await expect(cover).toHaveAttribute("src", "/media/rive-detail.webp");
          await thumbs.last().click();
          await expect(cover).toHaveAttribute("src", "/media/rive-face.webp");
          await expect(counter).toHaveText("1 / 3");
          const prevBox = (await previous.boundingBox())!,
            nextBox = (await next.boundingBox())!;
          expect(nextBox.x > prevBox.x).toBe(!rtl);
          expect(await arrowPointsRight(previous)).toBe(rtl);
          expect(await arrowPointsRight(next)).toBe(!rtl);
          if (mobile) await next.click();
          else {
            await next.focus();
            await next.press("Enter");
            await expect(next).toBeFocused();
          }
          await expect(heading).toHaveText("Bords naturels");
          await expect(counter).toHaveText("2 / 3");
          await expect(thumbs).toHaveCount(0);
          await expect(cover).toHaveAttribute(
            "src",
            "/media/bords-naturels.webp",
          );
          await expect(link).toHaveAttribute(
            "href",
            paths[lang].collection + "bords-naturels/",
          );
          await checkText("fr", bords, lang === "fr");
          if (mobile) await next.click();
          else await next.press(forwardKey);
          await expect(heading).toHaveText("Ronde fumée");
          await expect(counter).toHaveText("3 / 3");
          await expect(cover).toHaveAttribute("src", "/media/ronde-fumee.webp");
          await expect(thumbs).toHaveCount(0);
          await expect(link).toHaveAttribute(
            "href",
            paths[lang].coffee + "ronde-fumee/",
          );
          await checkText("ary", darija, rtl);
          if (mobile) await previous.click();
          else await previous.press(rtl ? "ArrowRight" : "ArrowLeft");
          await expect(counter).toHaveText("2 / 3");
          await previous.click();
          await expect(counter).toHaveText("1 / 3");
          await expect(cover).toHaveAttribute(
            "src",
            "/media/rive-transparente.webp",
          );
          await expect(thumbs.first()).toHaveAttribute("aria-pressed", "true");
          await expect(original).not.toBeVisible();
          await expect(section.locator(".storySignature")).toHaveCount(0);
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
