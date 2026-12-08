import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:3010';
const out = 'docs/recette/home-hero-grid';
await fs.mkdir(out, {recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage();
const report = {pages:[],links:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
try {
  for (const [path,lang] of [['/','fr'],['/en/','en'],['/ar/','ar']]) {
    for (const width of [1440,820,390]) {
      await page.setViewportSize({width,height:width===390?844:900});
      assert.equal((await page.goto(base+path)).status(),200);
      await page.evaluate(async()=>{
        await document.fonts.ready;
        for(const i of document.images) i.loading='eager';
        await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
      });
      const metrics=await page.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
        const background=e=>{for(let p=e;p;p=p.parentElement){const c=getComputedStyle(p).backgroundColor;if(c!=='rgba(0, 0, 0, 0)')return c;}};
        return {
          lang:document.documentElement.lang,dir:document.documentElement.dir,width:innerWidth,scroll:document.documentElement.scrollWidth,
          backgrounds:{navbar:background(q('.mast')),hero:background(q('.homePhotoHero')),collections:background(q('.homeCollections'))},
          navbarPosition:getComputedStyle(q('.mast')).position,
          title:rect(q('.homePhotoHero h1')),photo:rect(q('.homeHeroVisual')),context:rect(q('.homeHeroContext')),
          highlight:getComputedStyle(q('.homePhotoHero h1 .sectionHighlight')).backgroundColor,
          columns:getComputedStyle(q('.homeSelectionGrid')).gridTemplateColumns.split(' ').length,
          cards:[...document.querySelectorAll('.homeSelectionGrid .reviewCard')].map(a=>({name:a.querySelector('h3').textContent,href:a.getAttribute('href'),photo:rect(a.querySelector('.reviewCardVisual')),caption:rect(a.querySelector('.reviewCardCopy')),children:[...a.querySelector('.reviewCardCopy').children].map(e=>e.tagName),imageLoaded:a.querySelector('img').naturalWidth>0})),
        };
      });
      assert.equal(metrics.lang,lang);
      assert.equal(metrics.dir,lang==='ar'?'rtl':'ltr');
      assert.equal(metrics.scroll,width);
      assert.equal(metrics.backgrounds.navbar,metrics.backgrounds.collections);
      assert.equal(metrics.backgrounds.hero,metrics.backgrounds.collections);
      assert.equal(metrics.columns,width===1440?3:width===820?2:1);
      assert.equal(metrics.cards.length,6);
      assert.equal(new Set(metrics.cards.map(c=>c.href)).size,6);
      assert.ok(metrics.cards.every(c=>c.imageLoaded && JSON.stringify(c.children)==='["H3","SPAN"]'));
      if(width===390) {
        assert.ok(metrics.title.bottom<=metrics.photo.y);
        assert.ok(metrics.photo.bottom<=metrics.context.y);
      } else {
        assert.ok(metrics.photo.y>=Math.max(metrics.title.bottom,metrics.context.bottom));
      }
      if(width===1440) {
        assert.ok(metrics.title.height<170,'H1 should fit on two lines');
        for(const row of [metrics.cards.slice(0,3),metrics.cards.slice(3)]) {
          assert.ok(Math.max(...row.map(c=>c.photo.y))-Math.min(...row.map(c=>c.photo.y))<1);
          assert.ok(Math.max(...row.map(c=>c.caption.y))-Math.min(...row.map(c=>c.caption.y))<1);
        }
        assert.ok(lang==='ar'?metrics.cards[0].photo.x>metrics.cards[1].photo.x:metrics.cards[0].photo.x<metrics.cards[1].photo.x);
      }
      report.pages.push({path,...metrics});
      if(width!==820 && lang!=='en') {
        await page.evaluate(()=>document.activeElement?.blur());
        const style='.skip, nextjs-portal { visibility: hidden !important; }';
        await page.screenshot({path:`${out}/${lang}-hero-${width}.png`,style,clip:{x:0,y:0,width,height:Math.ceil(await page.locator('.homePhotoHero').evaluate(e=>e.getBoundingClientRect().bottom))}});
        await page.locator('#materiaux').screenshot({path:`${out}/${lang}-selection-${width}.png`,style});
        if(lang==='fr') await page.screenshot({path:`.local/hero-grid-full-${width}.png`,fullPage:true,style});
      }
      await page.evaluate(()=>scrollTo(0,600));
      assert.equal(await page.locator('.mast').first().evaluate(e=>getComputedStyle(e).backgroundColor),metrics.backgrounds.collections);
    }
  }
  for(const path of ['/tables-a-manger/','/tables-basses/']) {
    assert.equal((await page.goto(base+path)).status(),200);
    assert.equal(await page.locator('.reviewCardCopy p').count(),0);
    const count=await page.locator('.reviewCard').count();
    assert.ok(count>0);
    report.pages.push({path,cards:count,cardParagraphs:0});
  }
  const hrefs=[...new Set(report.pages.filter(p=>p.path==='/').flatMap(p=>Array.isArray(p.cards)?p.cards.map(c=>c.href):[]))];
  for(const href of hrefs) {
    await page.goto(base);
    await page.locator(`.homeSelectionGrid a[href="${href}"]`).click();
    await page.waitForURL(base+href);
    report.links.push({href,h1:await page.locator('h1').textContent()});
  }
  assert.deepEqual(report.errors,[]);
  console.log('FR/EN/AR · 1440/820/390 · backgrounds, hero order, six cards and links: PASS');
} finally {
  await fs.writeFile(`${out}/verifications.json`,JSON.stringify(report,null,2));
  await browser.close();
}
