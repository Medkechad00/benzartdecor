import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium, expect as playwrightExpect } from "@playwright/test";
import sharp from "sharp";

const base = "http://127.0.0.1:3010";
const output = ".local/finalisation";
const expect = playwrightExpect.configure({ timeout: 30_000 });
const paths = {
  fr: ["/guides/noyer-naturel-ou-resine/", "/tables-a-manger/rive-transparente/", "/"],
  en: ["/en/guides/walnut-or-resin/", "/en/dining-tables/rive-transparente/", "/en/"],
  ar: ["/ar/adilla/jawz-aw-ratinj/", "/ar/tawilat-taam/rive-transparente/", "/ar/"],
};
const widths = [390, 768, 1440];
const report = [];
const browser = await chromium.launch({ channel: "chrome" });

async function visit(page, path) {
  const response = await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 60_000 });
  assert.equal(response.status(), 200, path);
  assert.match(response.headers()["x-robots-tag"], /noindex/);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width, path);
}

function same(left, right, message) {
  assert(Math.abs(left - right) < 1.25, message + " (" + left + ", " + right + ")");
}

async function capture(page, name, bounds) {
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.activeElement?.blur();
  });
  const image = sharp(await page.screenshot({
    fullPage: true,
    scale: "css",
    animations: "disabled",
    style: ".skip,nextjs-portal{visibility:hidden!important}",
  }));
  const { width, height } = await image.metadata();
  const left = Math.max(0, Math.floor(bounds.left));
  const top = Math.max(0, Math.floor(bounds.top));
  const right = Math.min(width, Math.ceil(bounds.right));
  const bottom = Math.min(height, Math.ceil(bounds.bottom));
  await image.extract({ left, top, width: right - left, height: bottom - top })
    .webp({ quality: 93 }).toFile(output + "/" + name);
  console.log(name + " · " + (right - left) + " × " + (bottom - top) + " px");
}

async function guideLayout(page, lang, width) {
  await visit(page, paths[lang][0]);
  await page.locator(".editorialGuide img").evaluateAll(async images => {
    for (const image of images) image.loading = "eager";
    await Promise.all(images.map(image => image.decode()));
  });
  if (lang === "ar") {
    await page.locator(".editorialComparisonColumn").last().locator("figcaption").evaluate(caption => {
      // Exercise a longer translation in the browser without altering the editorial record.
      const sentence = " تتّبع حافة خشب الجوز حيث تلتقي بالراتنج، وراقب كيف يظهر هذا الخط من جهات الطاولة المختلفة. ";
      caption.append(sentence.repeat(3));
    });
  }
  const data = await page.evaluate(() => {
    const rtl = document.documentElement.dir === "rtl";
    const rect = element => {
      const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(element);
      const textRects = [...text.getClientRects()];
      return {
        left, right, top: top + scrollY, bottom: bottom + scrollY, width, height,
        start: rtl ? right : left,
        maxInlineSize: getComputedStyle(element).maxInlineSize,
        textEnd: Math.max(...textRects.map(line => line.right)),
      };
    };
    const comparison = [...document.querySelectorAll(".editorialComparisonColumn")].map(card => ({
      card: rect(card),
      display: getComputedStyle(card).display,
      slots: [".editorialPhoto", "figcaption", "h3", ":scope > p", ".editorialComparisonAction a"]
        .map(selector => rect(card.querySelector(selector))),
      price: card.querySelector(".editorialOffer")?.innerText || null,
      href: card.querySelector(".editorialComparisonAction a").getAttribute("href"),
    }));
    const descriptions = [
      ".editorialOpeningText .sectionLead", ".editorialNote", "#choice > p", ".editorialNext > div:not(#choice) > p",
    ].map(selector => rect(document.querySelector(selector)));
    return {
      rtl, comparison, descriptions,
      article: rect(document.querySelector(".editorialGuide")),
      comparisonHeading: rect(document.querySelector("#comparison-title")),
      detailCopy: rect(document.querySelector("#grain .editorialChapterCopy p")),
      detailImage: rect(document.querySelector("#grain .editorialPhoto")),
    };
  });
  assert.equal(data.rtl, lang === "ar");
  assert.equal(data.comparison.length, 2);
  const [natural, resin] = data.comparison;
  assert(natural.href.endsWith("/bords-naturels/"));
  assert(resin.href.endsWith("/rive-transparente/"));
  assert.equal(natural.price, null);
  if (resin.price) assert.match(resin.price, /17[\s,. ]000/);
  for (const description of data.descriptions) {
    assert.equal(description.maxInlineSize, "none");
    same(description.start, natural.slots[0].start, "Bord commun");
    same(description.width, width - 2 * Math.min(natural.slots[0].left, width - natural.slots[0].right),
      "Largeur utile du texte");
    if (width === 1440 && lang === "en") assert(description.textEnd > 720);
  }
  for (const {slots: [photo]} of data.comparison) assert(Math.abs(photo.width / photo.height - 1.25) < .01);
  if (width > 390) {
    natural.slots.forEach((slot, i) => same(slot.top, resin.slots[i].top, "Rangée du comparatif " + (i + 1)));
    assert(data.detailCopy.width <= data.detailImage.width + 1);
  } else {
    assert(resin.card.top > natural.card.bottom);
    for (const {display, slots} of data.comparison) {
      assert.equal(display, "block");
      assert(slots[2].top - slots[1].bottom <= 15, "Hauteur de carte naturelle");
    }
  }
  if (lang === "en" && width === 1440) {
    await capture(page, "comparatif-en-1440.webp", {
      left: 0, right: width, top: data.comparisonHeading.top - 20,
      bottom: Math.max(natural.slots[4].bottom, resin.slots[4].bottom) + 28,
    });
    await capture(page, "descriptions-en-1440.webp", {
      left: 0, right: width, top: data.article.top, bottom: data.article.bottom,
    });
  }
  return data;
}

async function font(page, selector) {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    return fonts.filter(item => item.glyphCount > 0).map(item => item.familyName);
  } finally {
    await cdp.detach();
  }
}

async function questionLayout(page, lang, width) {
  await visit(page, paths[lang][1]);
  await expect(page.locator(".productRequestAction")).toBeEnabled();
  const group = '[data-faq-journey="product"]';
  const first = page.locator(group + " details:first-of-type > summary");
  const second = page.locator(group + " details:nth-of-type(2) > summary");
  await first.scrollIntoViewIfNeeded();
  const rows = await page.locator(group + " summary").evaluateAll(summaries => summaries.map(summary => {
    const text = summary.firstElementChild;
    const marker = summary.querySelector(".faqIndicator");
    const style = getComputedStyle(summary);
    const childStyle = getComputedStyle(text);
    const row = summary.getBoundingClientRect();
    const icon = marker.getBoundingClientRect();
    return {
      family: style.fontFamily, childFamily: childStyle.fontFamily, weight: childStyle.fontWeight,
      size: childStyle.fontSize, lineHeight: childStyle.lineHeight,
      open: summary.parentElement.open,
      marker: getComputedStyle(marker, "::before").content,
      after: getComputedStyle(summary, "::after").content,
      native: getComputedStyle(summary, "::marker").content,
      icons: summary.querySelectorAll(".faqIndicator,svg").length,
      hidden: marker.getAttribute("aria-hidden"),
      edge: summary.matches(":dir(rtl)") ? icon.left - row.left : row.right - icon.right,
    };
  }));
  assert(rows.length >= 2);
  for (const row of rows) {
    assert.equal(row.family, row.childFamily);
    assert.equal(row.weight, row.open ? "700" : "400");
    assert.equal(row.marker, row.open ? '"−"' : '"+"');
    assert.equal(row.after, "none");
    assert.equal(row.native, '""');
    assert.equal(row.icons, 1);
    assert.equal(row.hidden, "true");
    same(row.edge, 0, "Bord logique du signe");
  }
  if (width !== 1440) return rows;
  const rendered = await font(page, group + " details:first-of-type > summary > span:first-child");
  assert(rendered.length > 0);
  if (lang === "ar") assert(rendered.includes("IBM Plex Sans Arabic"));
  if (lang === "fr") {
    const bounds = await page.locator(group).evaluate(section => {
      const { left, right, top } = section.getBoundingClientRect();
      const { bottom } = section.querySelector("details:nth-of-type(2)").getBoundingClientRect();
      return { left: left - 18, right: right + 18, top: top + scrollY - 16, bottom: bottom + scrollY + 16 };
    });
    await capture(page, "faq-rive-fr-1440.webp", bounds);
  }
  await first.press("Enter");
  await expect(first.locator("..")).not.toHaveAttribute("open");
  await first.press("Tab");
  await expect(second).toBeFocused();
  assert.equal(await second.evaluate(summary => summary.matches(":focus-visible")), true);
  await second.press("Enter");
  await expect(second.locator("..")).toHaveAttribute("open", "");
  await expect(first.locator("..")).not.toHaveAttribute("open");
  await second.press("Space");
  await expect(second.locator("..")).not.toHaveAttribute("open");
  await visit(page, paths[lang][2]);
  const reference = ".reviewFaqQuestions details:first-of-type > summary > span:first-child";
  await page.locator(reference).scrollIntoViewIfNeeded();
  const referenceStyle = await page.locator(reference).evaluate(element => {
    const style = getComputedStyle(element);
    return { family: style.fontFamily, weight: style.fontWeight, size: style.fontSize, lineHeight: style.lineHeight };
  });
  const referenceFonts = await font(page, reference);
  const [row] = rows;
  assert.deepEqual({family: row.family, weight: row.weight, size: row.size, lineHeight: row.lineHeight}, referenceStyle);
  assert.equal(rendered[0], referenceFonts[0]);
  return {rows, rendered, referenceFonts};
}

await fs.mkdir(output, { recursive: true });
try {
  for (const width of widths) {
    for (const lang of Object.keys(paths)) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      const guide = await guideLayout(page, lang, width);
      const faq = await questionLayout(page, lang, width);
      assert.deepEqual(errors, []);
      report.push({ lang, width, guide, faq });
      console.log(lang.toUpperCase() + " · " + width + " px · guide et FAQ vérifiés");
      await page.close();
    }
  }
} finally {
  await fs.writeFile(output + "/verification.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
