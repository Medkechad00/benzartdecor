import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:3010';
const out = 'docs/recette/home-redesign';
await fs.mkdir(out, {recursive:true});
const browser = await chromium.launch({channel:'chrome', headless:true});
const page = await browser.newPage({viewport:{width:1440,height:900}});
const report = {pages:[], interactions:[], errors:[]};
page.on('pageerror', e => report.errors.push(e.message));
async function settled() {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) img.loading = 'eager';
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  });
}
try {
  for (const [path, lang] of [['/','fr'],['/en/','en'],['/ar/','ar'],['/tables-a-manger/','fr'],['/tables-basses/','fr']]) {
    for (const width of [1440,390,320]) {
      await page.setViewportSize({width,height:width===390?844:900});
      const response = await page.goto(base + path);
      assert.equal(response.status(),200);
      await settled();
      const metrics = await page.evaluate(() => ({
        lang:document.documentElement.lang, dir:document.documentElement.dir,
        width:innerWidth, scroll:document.documentElement.scrollWidth,
        h1:document.querySelector('h1')?.textContent,
        cards:[...document.querySelectorAll('main .reviewCard')].map(a=>({title:a.querySelector('h3')?.textContent, href:a.getAttribute('href'), image:a.querySelector('img')?.naturalWidth, rendered:a.querySelector('img')?.getBoundingClientRect().width, fit:getComputedStyle(a.querySelector('img')).objectFit})),
        broken:[...document.images].filter(i=>!i.complete || !i.naturalWidth).map(i=>i.currentSrc),
        canonical:document.querySelector('link[rel=canonical]')?.href,
        robots:document.querySelector('meta[name=robots]')?.content,
        alternates:[...document.querySelectorAll('link[rel=alternate]')].map(a=>({lang:a.hreflang,href:a.href})),
        heroBottom:document.querySelector('.homePhotoHero')?.getBoundingClientRect().bottom,
      }));
      assert.equal(metrics.lang,lang);
      assert.equal(metrics.dir,lang==='ar'?'rtl':'ltr');
      assert.ok(metrics.scroll<=width, `overflow ${path} ${width}`);
      assert.deepEqual(metrics.broken,[]);
      assert.ok(metrics.cards.every(c=>c.image>0));
      assert.ok(metrics.cards.every(c=>c.fit==='cover'));
      // naturalWidth is density-corrected for width-descriptor srcsets.
      if (path==='/' || path==='/en/' || path==='/ar/') {
        assert.equal(metrics.cards.length,6);
        assert.equal(new Set(metrics.cards.map(c=>c.href)).size,6);
        assert.equal(await page.locator('#chez-nos-clients blockquote').count(),0);
      }
      report.pages.push({path,...metrics});
      if(width!==320 && (path==='/ar/' || path==='/tables-a-manger/' || path==='/tables-basses/')) {
        await page.screenshot({path:`${out}/${path==='/ar/'?'ar':path.includes('basses')?'coffee':'collection'}-${width}.png`,fullPage:true});
      }
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(base);
  const notes = page.locator('.homeStories .workshopProjectWords');
  const originalNote = await notes.textContent();
  await page.locator('.homeStories .projectNav button').last().click();
  assert.notEqual(await notes.textContent(),originalNote);
  report.interactions.push({workshopNavigation:true});
  const treatments=await page.evaluate(() => {
    const props=e=>{const c=getComputedStyle(e);return {font:c.font, color:c.color};};
    return {reference:props(document.querySelector('.homeOrder .editorialLink')),primary:props(document.querySelector('.homePhotoHero .reviewAction'))};
  });
  assert.deepEqual(treatments.primary,treatments.reference);
  report.interactions.push({sharedActionTreatment:treatments});
  const card = page.locator('.homeSelectionGrid .reviewCard').first();
  const href = await card.getAttribute('href');
  await card.click();
  await page.waitForURL(base+href);
  const title = await page.locator('h1').textContent();
  await page.goto(base+'/tables-a-manger/');
  await page.locator(`.reviewCard[href="${href}"]`).click();
  await page.waitForURL(base+href);
  assert.equal(await page.locator('h1').textContent(),title);
  report.interactions.push({sameModelFromHomeAndCollection:href,title});
  await page.goto(base);
  const banner = page.locator('.reviewBanner .reviewAction').first();
  await banner.scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await banner.focus();
  assert.equal(await banner.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
  const before=await banner.boundingBox();
  await banner.hover();
  assert.deepEqual(await banner.boundingBox(),before);
  const destination=await banner.getAttribute('href');
  await banner.click();
  await page.waitForURL(base+destination);
  const submit=page.locator('button.inquirySubmit');
  assert.equal(await submit.getAttribute('type'),'submit');
  await submit.click();
  await page.locator('input[name=phone][aria-invalid=true]').waitFor();
  await page.locator('input[name=phone]').fill('+12025550168');
  await page.locator('textarea[name=note]').fill('Recette UI locale du 4 décembre : table en noyer, livraison Marrakech.');
  const request=page.waitForResponse(r=>r.url().includes('/api/demande/') && r.request().method()==='POST');
  await submit.focus();
  await page.keyboard.press('Enter');
  const response=await request;
  assert.equal(response.status(),200);
  await page.locator('.inquirySuccess').waitFor();
  report.interactions.push({photoCTA:destination,formSubmitted:true,status:response.status(),confirmation:await page.locator('.inquirySuccess').innerText()});
  await page.goto(base);
  await page.keyboard.press('Tab');
  report.interactions.push({keyboardFocus:await page.evaluate(()=>document.activeElement?.textContent)});
  assert.deepEqual(report.errors,[]);
} finally {
  await fs.writeFile(`${out}/verifications.json`,JSON.stringify(report,null,2));
  await browser.close();
}
console.log('Homepage FR/EN/AR, collections, photos, RTL, navigation and form: PASS');
