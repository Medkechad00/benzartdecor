import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

// Local-only acceptance: no inquiry submission and no external communication.
const origin = "http://127.0.0.1:3010";
const folder = "docs/recette/guides-atelier";
const routes = {
  fr: { home: "/", index: "/guides/", budget: "/guides/prix-table-noyer/", guide: "/guides/dimensions-table-a-manger/", coffeeGuide: "/guides/dimensions-table-basse/", material: "/guides/noyer-naturel-ou-resine/", workshop: "/atelier-et-commande/", collection: "/tables-a-manger/", coffee: "/tables-basses/" },
  en: { home: "/en/", index: "/en/guides/", budget: "/en/guides/walnut-table-budget/", guide: "/en/guides/dining-table-dimensions/", coffeeGuide: "/en/guides/coffee-table-dimensions/", material: "/en/guides/walnut-or-resin/", workshop: "/en/workshop-and-orders/", collection: "/en/dining-tables/", coffee: "/en/coffee-tables/" },
  ar: { home: "/ar/", index: "/ar/adilla/", budget: "/ar/adilla/taklifat-tawila/", guide: "/ar/adilla/maqasat/", coffeeGuide: "/ar/adilla/maqasat-tawilat-qahwa/", material: "/ar/adilla/jawz-aw-ratinj/", workshop: "/ar/alwarsha-wattalab/", collection: "/ar/tawilat-taam/", coffee: "/ar/tawilat-qahwa/" },
};
const legacy = {
  "/en/dining-table-dimensions/": routes.en.guide,
  "/en/coffee-table-dimensions/": routes.en.coffeeGuide,
  "/ar/maqasat/": routes.ar.guide,
  "/ar/maqasat-tawilat-qahwa/": routes.ar.coffeeGuide,
  "/dimensions-table-a-manger/": routes.fr.guide,
  "/dimensions-table-basse/": routes.fr.coffeeGuide,
};
await mkdir(folder, { recursive: true });
const report = { redirects: [], pages: [], journeys: [], returns: [], links: [], focus: [], errors: [] };
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
page.on("pageerror", error => report.errors.push(error.message));
const localLinks = new Set();
async function visit(path, decode = true) {
  const response = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  assert.equal(response.status(), 200, path);
  await page.evaluate(async (decode) => {
    await document.fonts.ready;
    if (!decode) return;
    await Promise.all([...document.querySelectorAll("main img")].map(async img => {
      img.loading = "eager";
      try { await img.decode(); } catch {
        throw new Error("Image could not decode: " + img.currentSrc);
      }
    }));
  }, decode);
}
const linkStyle = el => {
  const css = getComputedStyle(el), span = getComputedStyle(el.querySelector("span"));
  return { font: css.fontFamily, size: css.fontSize, weight: css.fontWeight, color: css.color, gap: css.gap, line: span.textDecorationLine, underline: span.textUnderlineOffset, thickness: span.textDecorationThickness };
};
try {
  for (const [from, to] of Object.entries(legacy)) {
    const response = await fetch(origin + from + "?source=guide-check", { redirect: "manual" });
    assert.equal(response.status, 308, from);
    const location = new URL(response.headers.get("location"), origin);
    assert.equal(location.pathname, to);
    assert.equal(location.searchParams.get("source"), "guide-check");
    report.redirects.push({ from, to, status: response.status, queryPreserved: true });
  }
  const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
  for (const old of Object.keys(legacy)) assert.ok(!sitemap.includes(origin + old + "<"), old);
  for (const [lang, paths] of Object.entries(routes)) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await visit(paths.home, false);
      const homepageLink = page.locator(`a.editorialLink[href="${lang === "fr" ? "/livraison/" : lang === "en" ? "/en/delivery/" : "/ar/tawsil/"}"]`).first();
      const referenceStyle = await homepageLink.evaluate(linkStyle);
      for (const id of ["budget", "guide", "coffeeGuide", "material", "workshop", "collection", "coffee"]) {
        const path = paths[id];
        await visit(path);
        const info = await page.evaluate(() => ({
          lang: document.documentElement.lang, dir: document.documentElement.dir,
          h1: [...document.querySelectorAll("main h1")].map(n => n.textContent),
          h2: [...document.querySelectorAll("main h2")].map(n => n.textContent),
          canonical: document.querySelector('link[rel="canonical"]')?.href,
          title: document.title, description: document.querySelector('meta[name="description"]')?.content,
          alternates: Object.fromEntries([...document.querySelectorAll("link[hreflang]")].map(n => [n.hreflang, n.href])),
          robots: document.querySelector('meta[name="robots"]')?.content,
          overflow: document.documentElement.scrollWidth > innerWidth,
          images: [...document.querySelectorAll("main img")].map(n => ({ alt: n.alt, loaded: n.complete && n.naturalWidth > 0 })),
          links: [...document.querySelectorAll("main a[href]")].map(n => n.getAttribute("href")),
          height: document.documentElement.scrollHeight,
        }));
        assert.equal(info.lang, lang); assert.equal(info.dir, lang === "ar" ? "rtl" : "ltr");
        assert.equal(info.h1.length, 1, path); assert.equal(info.canonical, origin + path);
        assert.ok(info.title && info.description); assert.match(info.robots, /noindex/);
        assert.equal(info.overflow, false, path + " overflow at " + width);
        for (const l of Object.keys(routes)) assert.equal(info.alternates[l], origin + routes[l][id], path + " hreflang");
        assert.ok(info.images.length > 0, path + " photo"); assert.ok(info.images.every(n => n.loaded), path + " images loaded");
        assert.ok(info.images.some(n => n.alt), path + " informative photo alt");
        assert.ok(sitemap.includes(origin + path), path + " sitemap");
        if (width === 1440) {
          const html = await (await fetch(origin + path)).text();
          const initial = await page.evaluate(html => {
            const doc = new DOMParser().parseFromString(html, "text/html");
            return { h1: doc.querySelector("main h1")?.textContent, canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"), text: doc.querySelector("main")?.textContent.length };
          }, html);
          assert.equal(initial.h1, info.h1[0], path + " server HTML");
          assert.equal(initial.canonical, info.canonical);
          assert.ok(initial.text > 250);
        }
        const highlights = await page.locator("main h1 .sectionHighlight, main h2 .sectionHighlight").evaluateAll(nodes => nodes.map(node => ({ clone: getComputedStyle(node).boxDecorationBreak, background: getComputedStyle(node).backgroundColor })));
        assert.ok(highlights.length > 0);
        assert.ok(highlights.every(item => item.clone === "clone" && item.background !== "rgba(0, 0, 0, 0)"), path + " multiline yellow");
        if (id === "budget") {
          for (const selector of [".editorialComparisonColumn .editorialLink", ".editorialNext .reviewAction", "footer .reviewAction"]) {
            const link = page.locator(selector).first();
            await page.keyboard.press("Tab");
            const focus = await link.evaluate(el => {
              el.focus({ preventScroll: true });
              el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
              const rect = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              return {
                visible: el.matches(":focus-visible"),
                inViewport: rect.top >= 0 && rect.bottom <= innerHeight,
                outline: style.outlineStyle,
                outlineWidth: style.outlineWidth,
              };
            });
            assert.ok(focus.visible && focus.inViewport && focus.outline !== "none" && parseFloat(focus.outlineWidth) >= 2, `${path} ${width} ${selector} ${JSON.stringify(focus)}`);
            if (selector.includes("editorialNext")) {
              const geometry = el => { const r = el.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; };
              const before = await link.evaluate(geometry);
              await link.hover();
              const after = await link.evaluate(geometry);
              assert.deepEqual(after, before, "CTA geometry on hover");
            }
            report.focus.push({ lang, width, selector, ...focus });
          }
        }
        for (const href of info.links) if (href.startsWith("/")) localLinks.add(href);
        const file = `${folder}/${id}-${lang}-${width}.webp`;
        await page.mouse.move(0, 0);
        await page.evaluate(() => {
          document.activeElement?.blur();
          window.scrollTo({ top: 0, behavior: "instant" });
        });
        await sharp(await page.screenshot({ fullPage: true, animations: "disabled" })).webp({ quality: 86 }).toFile(file);
        report.pages.push({ path, lang, width, file, ...info });
        console.log(`${lang} ${width} ${id}: OK`);
        if (id === "collection" || id === "coffee") {
          const guideId = id === "collection" ? "guide" : "coffeeGuide";
          const invite = page.locator(".collectionGuideInvite .editorialLink");
          assert.equal(await invite.getAttribute("href"), paths[guideId]);
          assert.deepEqual(await invite.evaluate(linkStyle), referenceStyle, path + " homepage secondary link");
          await page.keyboard.press("Tab");
          await invite.focus();
          assert.ok(await invite.evaluate(el => el.matches(":focus-visible") && getComputedStyle(el).outlineStyle !== "none"), "keyboard focus");
          await page.keyboard.press("Enter");
          await page.waitForURL(origin + paths[guideId]);
          await page.waitForLoadState("domcontentloaded");
          await page.locator("a.guideReturn").click();
          await page.waitForURL(origin + path);
          report.journeys.push({ lang, width, collection: path, guide: paths[guideId], returned: true });
        }
      }
    }
    for (const [collection, guideId, slug, measure] of [["collection", "guide", "rive-transparente", "230"], ["coffee", "coffeeGuide", "ronde-fumee", "85"]]) {
      const model = paths[collection] + slug + "/";
      await visit(model);
      await page.locator(".measureGrid input").first().fill(measure);
      await page.locator("a.guideLink").click();
      await page.waitForURL(origin + paths[guideId]);
      await page.waitForFunction(path => document.querySelector("a.guideReturn")?.getAttribute("href") === path, model);
      await page.locator("a.guideReturn").click();
      await page.waitForURL(origin + model);
      await page.waitForFunction(value => document.querySelector(".measureGrid input")?.value === value, measure);
      // The same selection also survives model → collection → guide → model.
      await visit(paths[collection]);
      await page.locator(".collectionGuideInvite a").click();
      await page.waitForURL(origin + paths[guideId]);
      await page.waitForFunction(path => document.querySelector("a.guideReturn")?.getAttribute("href") === path, model);
      await page.locator("a.guideReturn").click();
      await page.waitForURL(origin + model);
      await page.waitForFunction(value => document.querySelector(".measureGrid input")?.value === value, measure);
      report.returns.push({ lang, model, guide: paths[guideId], measure, throughCollection: true });
    }
    await page.evaluate(() => sessionStorage.clear());
  }
  await visit("/en/coffee-table-dimensions/");
  assert.equal(new URL(page.url()).pathname, routes.en.coffeeGuide);
  for (const href of localLinks) {
    const url = new URL(href, origin);
    const response = await fetch(url);
    assert.equal(response.status, 200, href);
    if (url.hash) assert.ok((await response.text()).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), href);
    report.links.push(href);
  }
  for (const path of ["/guide-inexistant/", "/en/guides/missing/", "/ar/adilla/missing/"]) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
  assert.deepEqual(report.errors, []);
  console.log(JSON.stringify({ pages: report.pages.length, journeys: report.journeys.length, returns: report.returns.length, redirects: report.redirects.length, links: report.links.length, errors: report.errors }));
} finally {
  await writeFile(folder + "/verification.json", JSON.stringify(report, null, 2));
  await browser.close();
}
