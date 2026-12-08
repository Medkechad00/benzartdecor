import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
import { chromium, expect } from '@playwright/test';
import sharp from 'sharp';

// Read-only acceptance on the local preview. No real inquiry or external message is sent.
async function source(file) {
  const mod = { exports: {} };
  new Function('module', 'exports', ts.transpileModule(await fs.readFile(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(mod, mod.exports);
  return mod.exports;
}
const { paths } = await source('lib/languages.ts');
const { purchaseFaqCopy } = await source('lib/purchase-faq-copy.ts');
const guideIds = ['budget', 'guide', 'material', 'coffeeGuide', 'abroad'];
const base = 'http://127.0.0.1:3010';
const out = 'docs/recette/lancement-editorial';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { guides: [], faq: [], policies: [], returns: [], links: [], errors: [] };
const internal = new Set();
const style = '.skip,nextjs-portal{visibility:hidden!important}';
async function screenshot(locator, name) {
  await sharp(await locator.screenshot({ style })).webp({ quality: 82 }).toFile(`${out}/${name}.webp`);
}
async function visit(page, path) {
  const response = await page.goto(base + path, { waitUntil: 'load', timeout: 90000 });
  assert.equal(response.status(), 200, path);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('main h1').count(), 1, path);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${path}: overflow`);
}
async function links(page) {
  for (const href of await page.locator('main a[href^="/"]').evaluateAll(all => all.map(a => a.getAttribute('href')))) internal.add(href);
}
try {
  const sitemap = await (await fetch(base + '/sitemap.xml')).text();
  for (const lang of ['fr', 'en', 'ar']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: lang });
    const page = await context.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    const p = paths[lang];
    await visit(page, p.guides);
    await expect(page.locator('.guideCard')).toHaveCount(5);
    const indexLinks = await page.locator('.guideCard a').evaluateAll(all => all.map(a => a.getAttribute('href')));
    assert.deepEqual([...indexLinks].sort(), guideIds.map(id => p[id]).sort());
    for (const id of guideIds) {
      await visit(page, p.guides);
      await page.locator(`.guideCard a[href="${p[id]}"]`).click();
      await expect(page).toHaveURL(base + p[id]);
      await expect(page.locator('.editorialNext a.guideReturn')).toBeVisible();
      const metadata = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        alternates: [...document.querySelectorAll('link[hreflang]')].map(a => ({ lang: a.hreflang, path: new URL(a.href).pathname })),
        robots: document.querySelector('meta[name="robots"]')?.content,
        text: document.querySelector('main').textContent,
        dir: document.documentElement.dir,
      }));
      assert.equal(metadata.canonical, base + p[id]);
      for (const language of ['fr', 'en', 'ar']) assert.ok(metadata.alternates.some(a => a.lang === language && a.path === paths[language][id]));
      assert.ok(metadata.robots.includes('noindex'));
      assert.equal(metadata.dir, lang === 'ar' ? 'rtl' : 'ltr');
      assert.ok(metadata.text.length > 700);
      assert.ok(!/\d[\d ,.\u00a0]*\s*MAD\b/.test(metadata.text), 'No demonstration price belongs in a guide');
      assert.ok(sitemap.includes(base + p[id] + '</loc>'));
      await links(page);
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${lang}/${id}/${width}`);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      report.guides.push({ lang, id, path: p[id], canonical: metadata.canonical, reciprocalAlternates: true, widths: [1440, 390] });
    }
    // Footer destinations must be actual navigable links in each language.
    for (const id of ['privacy', 'legal']) {
      await visit(page, p.home);
      await page.locator(`footer a[href="${p[id]}"]`).click();
      await expect(page).toHaveURL(base + p[id]);
      const mail = await page.locator('.policySections a[href^="mailto:"]').first().getAttribute('href');
      const text = await page.locator('.policySections').innerText();
      assert.ok(!/\{email\}|\{phone\}|à compléter|to be completed/.test(text));
      await expect(page.locator('.policySections section')).toHaveCount(id === 'privacy' ? 8 : 6);
      await links(page);
      await page.setViewportSize({ width: 390, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      if (lang === 'fr' || lang === 'ar') await screenshot(page.locator('main'), `${lang}-${id}-390`);
      await page.setViewportSize({ width: 1440, height: 900 });
      report.policies.push({ lang, id, path: p[id], footerClick: true, mail });
    }
    // Inspect the same questions at the points where buying decisions occur.
    const model = p.collection + 'bords-naturels/';
    for (const [path, journeys] of [[model, ['model', 'order']], [p.project, ['order']], [p.workshop, ['workshop']], [p.delivery, ['delivery']]]) {
      await visit(page, path);
      for (const journey of journeys) {
        const faq = page.locator(`[data-faq-journey="${journey}"]`);
        await expect(faq.locator('details')).toHaveCount(purchaseFaqCopy[lang][journey].entries.length);
        const summary = faq.locator('summary').last();
        await summary.focus();
        if (await summary.locator('..').getAttribute('open') !== null) await summary.press('Enter');
        await summary.press('Enter');
        await expect(summary.locator('..')).toHaveAttribute('open', '');
        await links(page);
        report.faq.push({ lang, path, journey, keyboard: true });
      }
      if (path === p.project) {
        await expect(page.locator('.inquiryPrivacy')).toContainText('Mehdi Elmoudden');
        assert.equal(await page.locator('input[name="phone"]').getAttribute('required'), '');
        assert.equal(await page.locator('textarea[name="note"]').getAttribute('required'), null);
        assert.equal(await page.locator('input[name="measurements"]').getAttribute('required'), null);
        assert.equal(await page.locator('input[type="file"]').getAttribute('required'), null);
        await expect(page.locator('.inquiryPrivacy a[href="' + p.privacy + '"]')).toHaveCount(1);
        await page.setViewportSize({ width: 390, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        if (lang === 'fr') await screenshot(page.locator('.customProjectForm'), 'fr-formulaire-notice-390');
        await page.setViewportSize({ width: 1440, height: 900 });
      }
    }
    await visit(page, p.home);
    await expect(page.locator('#faq details')).toHaveCount(3);
    await links(page);
    // Configuration survives every guide, including the new remote-order guide.
    for (const id of guideIds) {
      const target = (id === 'coffeeGuide' ? p.coffee + 'ronde-fumee/' : model);
      await visit(page, target);
      await expect(page.locator('.productRequestAction')).toBeEnabled({ timeout: 30000 });
      const input = page.locator('.measureGrid input').first();
      const value = String(Number(await input.inputValue()) + 5);
      await input.fill(value);
      await input.blur();
      await expect(input).toHaveValue(value);
      await expect(page.locator('.productRequestAction')).toBeEnabled({ timeout: 30000 });
      await visit(page, p[id]);
      await expect(page.locator('a.guideReturn')).toHaveAttribute('href', target);
      await page.locator('a.guideReturn').click();
      await expect(page).toHaveURL(base + target);
      await expect(page.locator('.measureGrid input').first()).toHaveValue(value);
      report.returns.push({ lang, guide: id, target, value });
    }
    await context.close();
  }
  // Verify the actual HTML destination and any chapter anchor of each CTA/FAQ link.
  for (const href of internal) {
    const url = new URL(href, base);
    const response = await fetch(url);
    assert.equal(response.status, 200, href);
    if (url.hash) {
      const html = await response.text();
      assert.ok(html.includes(`id="${url.hash.slice(1)}"`), `Missing chapter: ${href}`);
    }
    report.links.push(href);
  }
  assert.equal((await fetch(base + '/guides/sujet-inexistant/')).status, 404);
  assert.deepEqual(report.errors, []);
  report.result = 'PASS';
  console.log(JSON.stringify({ result: report.result, guides: report.guides.length, returns: report.returns.length, policies: report.policies.length, faq: report.faq.length, links: report.links.length }));
} finally {
  await fs.writeFile(`${out}/verifications.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
