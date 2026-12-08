import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const base = 'http://127.0.0.1:3010';
const out = 'docs/recette/collections-survol-restaure';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { pages: [], errors: [] };
const style = '.skip,nextjs-portal{visibility:hidden!important}';
try {
  for (const [path, lang] of [['/', 'fr'], ['/en/', 'en'], ['/ar/', 'ar']]) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390, isMobile: width === 390 });
      const page = await context.newPage();
      page.on('pageerror', error => report.errors.push(error.message));
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200);
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const image of document.querySelectorAll('#collections img, #chez-nos-clients img')) image.loading = 'eager';
        await Promise.all([...document.querySelectorAll('#collections img, #chez-nos-clients img')].map(image => image.decode().catch(() => {})));
      });
      const collection = page.locator('#collections');
      const choices = collection.locator('.homeCollectionChoice');
      const dining = collection.locator('.homeCollectionStagePhoto[data-collection="dining"]');
      const coffee = collection.locator('.homeCollectionStagePhoto[data-collection="coffee"]');
      await expect(collection.locator('img')).toHaveCount(2);
      await expect(collection.locator('button, .collectionGallery')).toHaveCount(0);
      await expect(dining).toHaveCSS('opacity', '1');
      await expect(coffee).toHaveCSS('opacity', '0');
      const metrics = await collection.evaluate(element => {
        const rect = selector => { const r = element.querySelector(selector).getBoundingClientRect(); return { x: r.x, y: r.y, bottom: r.bottom, width: r.width, height: r.height }; };
        return { heading: rect('.sectionTitle'), stage: rect('.homeCollectionStage'), first: rect('.homeCollectionChoice'), last: rect('.homeCollectionChoice:last-child'), font: getComputedStyle(element.querySelector('h3')).font, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      assert.equal(metrics.overflow, false);
      if (width === 1440) {
        await collection.scrollIntoViewIfNeeded();
        assert.ok(Math.abs(metrics.heading.y - metrics.stage.y) < 1, 'Title and photograph must share their top edge');
        assert.ok(Math.abs(metrics.last.bottom - metrics.stage.bottom) < 1, 'Last link and photograph must share their bottom edge');
        await choices.nth(1).hover();
        await expect(coffee).toHaveCSS('opacity', '1');
        await expect(dining).toHaveCSS('opacity', '0');
        await sharp(await collection.screenshot({ style })).webp({ quality: 85 }).toFile(`${out}/${lang}-collections-coffee-${width}.webp`);
        await choices.nth(0).hover();
        await expect(dining).toHaveCSS('opacity', '1');
        await expect(coffee).toHaveCSS('opacity', '0');
        const before = await collection.locator('.homeCollectionStage').boundingBox();
        // Tab from the first link to exercise real keyboard focus, then return.
        await choices.nth(0).focus();
        await page.keyboard.press('Tab');
        await expect(choices.nth(1)).toBeFocused();
        await expect(coffee).toHaveCSS('opacity', '1');
        await page.keyboard.press('Shift+Tab');
        await expect(dining).toHaveCSS('opacity', '1');
        assert.deepEqual(await collection.locator('.homeCollectionStage').boundingBox(), before);
      } else {
        assert.ok(metrics.first.y >= metrics.stage.bottom, 'Touch links must follow the photograph');
      }
      await sharp(await collection.screenshot({ style })).webp({ quality: 85 }).toFile(`${out}/${lang}-collections-${width}.webp`);
      const intro = page.locator('.homeTestimonialIntro');
      await expect(intro).toBeVisible();
      const subtitle = await intro.innerText();
      assert.ok(subtitle.length > 25);
      await expect(page.locator('.homeTestimonialExampleNote')).toHaveCount(0);
      const portrait = page.locator('.homeTestimonials');
      const reviews = [];
      for (let i = 0; i < 3; i++) {
        const metric = await portrait.evaluate(element => {
          const rect = selector => { const r = element.querySelector(selector).getBoundingClientRect(); return { y: r.y, bottom: r.bottom, height: r.height }; };
          return { id: element.dataset.projectId, text: element.querySelector('blockquote').textContent, photo: rect('.homeTestimonialPhoto'), quote: rect('blockquote'), nav: rect('.testimonialNav'), card: rect('article'), attribution: element.querySelector('.homeTestimonialAttribution').textContent };
        });
        assert.ok(metric.nav.y >= metric.quote.bottom);
        assert.ok(metric.nav.bottom <= metric.card.bottom - 8);
        if (width === 1440) {
          assert.ok(Math.abs(metric.quote.y - metric.photo.y) < 1);
          assert.ok(metric.photo.bottom - metric.nav.bottom >= 8 && metric.photo.bottom - metric.nav.bottom <= 16);
        }
        reviews.push(metric);
        const id = metric.id;
        await portrait.locator('.testimonialNav button').last().click();
        await expect(portrait).not.toHaveAttribute('data-project-id', id, { timeout: 30000 });
      }
      const longest = reviews.reduce((a, b) => a.text.length >= b.text.length ? a : b);
      for (let i = 0; i < 3 && await portrait.getAttribute('data-project-id') !== longest.id; i++) {
        const id = await portrait.getAttribute('data-project-id');
        await portrait.locator('.testimonialNav button').last().click();
        await expect(portrait).not.toHaveAttribute('data-project-id', id, { timeout: 30000 });
      }
      await sharp(await page.locator('#chez-nos-clients').screenshot({ style })).webp({ quality: 85 }).toFile(`${out}/${lang}-temoignages-${width}.webp`);
      const links = await choices.evaluateAll(elements => elements.map(e => ({ text: e.textContent, href: e.getAttribute('href') })));
      for (let i = 0; i < links.length; i++) {
        await page.goto(base + path);
        const link = page.locator('.homeCollectionChoice').nth(i);
        if (width === 390) await link.tap(); else await link.click();
        await expect(page).toHaveURL(base + links[i].href);
        await expect(page.locator('h1')).toHaveCount(1);
        assert.equal((await page.request.get(page.url())).status(), 200);
      }
      report.pages.push({ path, lang, width, metrics, links, subtitle, reviews, longest: longest.id });
      await context.close();
    }
  }
  assert.deepEqual(report.errors, []);
  report.result = 'PASS';
  console.log('PASS: FR/EN/AR, 1440/390, alignment, hover/focus, first-tap navigation, testimonial subtitle and longest review.');
} finally {
  await fs.writeFile(`${out}/verifications.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
