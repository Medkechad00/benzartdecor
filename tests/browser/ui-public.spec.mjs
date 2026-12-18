import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const root = 'docs/recette/ui-public';
const routes = {
  fr: ['/tables-a-manger/', '/tables-basses/', '/projet-sur-mesure/', '/atelier-et-commande/', '/confidentialite/', '/mentions-legales/'],
  en: ['/en/dining-tables/', '/en/coffee-tables/', '/en/custom-project/', '/en/workshop-and-orders/', '/en/privacy/', '/en/legal-notice/'],
  ar: ['/ar/tawilat-taam/', '/ar/tawilat-qahwa/', '/ar/mashrou-khas/', '/ar/alwarsha-wattalab/', '/ar/khousoussiya/', '/ar/ishaar-qanouni/'],
};
const names = ['collection', 'coffee', 'project', 'workshop', 'privacy', 'legal'];
async function ready(page, path) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
  await expect(page.locator('body > .mast')).toHaveAttribute('data-hidden', 'false');
  await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--public-header-height').trim() !== '', null, { timeout: 60000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const image of document.images) image.loading = 'eager';
    await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
  });
}
async function scrollTo(page, y) {
  await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
  await page.waitForTimeout(240);
}

for (const lang of Object.keys(routes)) for (const width of [390, 768, 1440]) {
  test(`${lang} ${width} · pages publiques, largeurs, FAQ et ancres`, async ({ page }) => {
    test.setTimeout(240000);
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    fs.mkdirSync(`${root}/after`, { recursive: true });
    for (const [index, path] of routes[lang].entries()) {
      await ready(page, path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      await expect(page.locator('main h1')).toHaveCount(1);
      expect(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily)).toContain(lang === 'ar' ? 'IBM Plex Sans Arabic' : 'BenzartWeb');
      await expect(page.locator('body > .mast')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect.poll(() => page.locator('main img').evaluateAll(images => images.filter(image => !image.complete || image.naturalWidth === 0).map(image => image.currentSrc || image.src))).toEqual([]);
      if (index < 2) {
        await expect(page.locator('.collectionModelsHead, #dining-models-title')).toHaveCount(0);
        expect(await page.locator('.modelGrid > *').count()).toBeGreaterThan(0);
        const intro = page.locator('.collectionGuideInvite > p');
        if (await intro.count()) expect(await intro.evaluate(el => el.clientWidth / el.parentElement.clientWidth)).toBeGreaterThan(.98);
      }
      if (index === 2 || index === 3) {
        const faq = page.locator('[data-faq-journey]');
        for (const summary of await faq.locator('summary').all()) {
          expect(await summary.evaluate(el => getComputedStyle(el, '::after').content)).toBe('none');
          expect(await summary.evaluate(el => el.getBoundingClientRect().width / el.closest('section').getBoundingClientRect().width)).toBeGreaterThan(.98);
          await summary.focus();
          await expect(summary).toHaveCSS('outline-style', 'solid');
        }
        if (index === 2) {
          for (const text of await page.locator('.projectOpening > h1, .projectOpening > p').all()) {
            expect(await text.evaluate(el => el.getBoundingClientRect().width / el.parentElement.getBoundingClientRect().width)).toBeGreaterThan(.98);
          }
          const form = await page.locator('.customProjectForm').boundingBox();
          const preparation = await page.locator('.projectWorkspace > section:first-child').boundingBox();
          if (width > 760) expect(lang === 'ar' ? form.x < preparation.x : form.x > preparation.x).toBe(true);
          else expect(form.y).toBeGreaterThan(preparation.y + preparation.height);
        } else {
          const study = page.locator('#matieres');
          await study.screenshot({ path: `${root}/after/workshop-block-${lang}-${width}.png` });
          const photos = await study.locator('.editorialPhoto').all();
          expect(photos).toHaveLength(2);
          const whole = await photos[0].boundingBox(), detail = await photos[1].boundingBox();
          if (width > 760) {
            expect(whole.width / detail.width).toBeGreaterThan(1.8);
            expect(Math.abs(whole.y - detail.y)).toBeLessThan(1);
            expect(Math.abs(whole.height - detail.height)).toBeLessThan(1);
          } else expect(detail.y).toBeGreaterThan(whole.y + whole.height);
        }
      }
      if (index >= 4) {
        const nav = page.locator('.policyNav');
        await expect(nav).toHaveCSS('position', width > 760 ? 'sticky' : 'static');
        const links = await nav.locator('a').all();
        for (const link of links) {
          const href = await link.getAttribute('href');
          await link.focus();
          await link.press('Enter');
          await page.waitForTimeout(250);
          const top = await page.locator(href).evaluate(el => el.getBoundingClientRect().top);
          const headerHeight = await page.locator('body > .mast').evaluate(el => el.offsetHeight);
          expect(top).toBeGreaterThanOrEqual(headerHeight - 1);
        }
      }
      await scrollTo(page, 0);
      await page.screenshot({ path: `${root}/after/${names[index]}-${lang}-${width}.png`, fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}

for (const lang of Object.keys(routes)) for (const width of [390, 768, 1440]) test(`Navbar ${lang} ${width} · direction, arrêt, focus, langue et menu`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await ready(page, routes[lang][0]);
  const mast = page.locator('body > .mast');
  const directory = `${root}/scroll-${lang}-${width}`;
  fs.mkdirSync(directory, { recursive: true });
  await page.screenshot({ path: `${directory}/01-top.png` });
  await scrollTo(page, 650);
  await expect(mast).toHaveAttribute('data-hidden', 'true');
  await page.screenshot({ path: `${directory}/02-down.png` });
  await page.waitForTimeout(450);
  await expect(mast).toHaveAttribute('data-hidden', 'true');
  await page.screenshot({ path: `${directory}/03-stopped.png` });
  await scrollTo(page, 647);
  await expect(mast).toHaveAttribute('data-hidden', 'true');
  await scrollTo(page, 580);
  await expect(mast).toHaveAttribute('data-hidden', 'false');
  await page.screenshot({ path: `${directory}/04-up.png` });
  await scrollTo(page, 750);
  await expect(mast).toHaveAttribute('data-hidden', 'true');
  const chooser = mast.locator('.reviewHeaderActions > .langMenu').first();
  await chooser.locator('summary').focus();
  await expect(mast).toHaveAttribute('data-hidden', 'false');
  await expect(chooser.locator('summary')).toHaveCSS('outline-style', 'solid');
  await chooser.locator('summary').press('Enter');
  await scrollTo(page, 850);
  await expect(mast).toHaveAttribute('data-hidden', 'false');
  await page.screenshot({ path: `${directory}/05-language.png` });
  await chooser.locator('summary').press('Escape');
  await expect(chooser).not.toHaveAttribute('open', '');
  if (width <= 940) {
    await mast.locator('.reviewMenuToggle').first().click();
    await expect(page.locator('dialog.reviewMenuDialog')).toBeVisible();
    await page.screenshot({ path: `${directory}/06-menu.png` });
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement.closest('dialog'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.reviewMenuDialog')).not.toBeVisible();
    await expect(mast.locator('.reviewMenuToggle').first()).toBeFocused();
  } else {
    const link = mast.locator('nav > a').nth(1);
    await link.hover();
    expect(await link.evaluate(el => getComputedStyle(el, '::after').backgroundColor)).toBe('rgb(245, 211, 64)');
    await link.focus();
    await expect(link).toHaveCSS('outline-style', 'solid');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(mast).toHaveCSS('transition-duration', '0s');
});

test('WhatsApp · hauteur faible, clavier et fin de grille accessibles', async ({ page, context }) => {
  await context.route('https://wa.me/**',route=>route.fulfill({body:'Intercepted locally; no send'}));
  for (const lang of Object.keys(routes)) {
    await page.setViewportSize({ width: 1440, height: 500 });
    await ready(page, routes[lang][2]);
    const form = page.locator('.customProjectForm');
    await expect(form).toHaveAttribute('data-sticky', 'false');
    await expect(form).toHaveCSS('position', 'static');
    await expect(form.locator('input[type="tel"],button[type="submit"]')).toHaveCount(0);
    const action=form.locator('a[href^="https://wa.me/"]');
    await action.scrollIntoViewIfNeeded();
    await expect(action).toBeInViewport();
    await action.focus();await expect(action).toBeFocused();
    const popup=page.waitForEvent('popup');await action.press('Enter');await (await popup).close();
    await expect(action).toBeInViewport();
    await page.screenshot({ path: `${root}/after/project-low-height-${lang}.png` });
    await page.setViewportSize({ width: 1440, height: 1800 });
    await expect(form).toHaveAttribute('data-sticky', 'true');
    await expect(form).toHaveCSS('position', 'sticky');
  }
});
