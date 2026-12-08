import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const base='http://127.0.0.1:3010',out='docs/recette/home-pairs';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={pages:[],interactions:[],errors:[]};
const style='.skip,nextjs-portal{visibility:hidden!important}';
async function ready(page){
  await page.evaluate(async()=>{
    await document.fonts.ready;
    for(const i of document.images)i.loading='eager';
    await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
  });
}
try{
  for(const [path,lang] of [['/','fr'],['/en/','en'],['/ar/','ar']]){
    for(const width of [1440,390]){
      const context=await browser.newContext({viewport:{width,height:width===390?844:900},hasTouch:width===390,isMobile:width===390});
      const page=await context.newPage();
      page.on('pageerror',e=>report.errors.push(e.message));
      assert.equal((await page.goto(base+path)).status(),200);
      await ready(page);
      const metrics=await page.evaluate(()=>{
        const q=s=>document.querySelector(s),rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom};};
        return {width:innerWidth,scroll:document.documentElement.scrollWidth,lang:document.documentElement.lang,dir:document.documentElement.dir,
          hero:{title:rect(q('.homePhotoHero h1')),photo:rect(q('.homeHeroVisual')),context:rect(q('.homeHeroContext')),detail:getComputedStyle(q('.homeHeroDetail')).display,actions:[...document.querySelectorAll('.homePhotoHeroActions a')].map(rect)},
          backgrounds:['body','.mast','.homePhotoHero'].map(s=>getComputedStyle(q(s)).backgroundColor),
          cards:[...document.querySelectorAll('.homeSelectionGrid .reviewCard')].map(c=>({name:c.querySelector('h3').textContent,photo:rect(c.querySelector('.reviewCardVisual')),photoHref:c.querySelector('.reviewCardVisual').getAttribute('href'),href:c.querySelector('.editorialLink').getAttribute('href'),textElements:[...c.querySelector('.reviewCardCopy').children].map(e=>e.tagName),loaded:c.querySelector('img').naturalWidth>0})),
          stage:getComputedStyle(q('.homeCollectionStage')).display,
        };
      });
      assert.equal(metrics.width,metrics.scroll);
      assert.equal(metrics.lang,lang);
      assert.equal(metrics.dir,lang==='ar'?'rtl':'ltr');
      assert.ok(metrics.backgrounds.every(c=>c==='rgb(255, 255, 255)'));
      assert.equal(metrics.cards.length,6);
      assert.equal(new Set(metrics.cards.map(c=>c.href)).size,6);
      assert.ok(metrics.cards.every(c=>c.loaded&&c.photoHref===c.href&&JSON.stringify(c.textElements)==='["H3","A"]'));
      if(width===1440){
        for(let i=0;i<6;i+=2){
          const a=metrics.cards[i].photo,b=metrics.cards[i+1].photo;
          assert.ok(Math.abs(a.b-b.b)<1);
          const ratio=i===2?b.w/a.w:a.w/b.w;
          assert.ok(ratio>1.45&&ratio<1.6);
        }
        assert.notEqual(metrics.hero.detail,'none');
        assert.ok(metrics.hero.actions.every(r=>r.b<=900));
      }else{
        assert.equal(metrics.hero.detail,'none');
        assert.ok(metrics.hero.title.b<=metrics.hero.photo.y);
        assert.ok(metrics.hero.photo.b<=metrics.hero.context.y);
        assert.equal(metrics.stage,'none');
        assert.equal(await page.locator('.homeCollectionMobilePhoto:visible').count(),2);
      }
      report.pages.push({path,...metrics});
      if(lang!=='en'){
        await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0);});
        const bottom=await page.locator('#materiaux').evaluate(e=>e.getBoundingClientRect().bottom+scrollY);
        const full=await page.screenshot({fullPage:true,style});
        await sharp(full).extract({left:0,top:0,width,height:Math.ceil(bottom)}).png().toFile(`${out}/${lang}-${width}.png`);
        for(const [id,name] of [['accueil','hero'],['collections','collections'],['materiaux','selection']])await page.locator('#'+id).screenshot({path:`${out}/${lang}-${name}-${width}.png`,style});
      }
      if(width===1440){
        const dining=page.locator('.homeCollectionChoice[data-collection=dining]'),coffee=page.locator('.homeCollectionChoice[data-collection=coffee]');
        await coffee.hover();
        assert.equal(await page.locator('.homeCollectionStagePhoto[data-collection=coffee]').evaluate(e=>getComputedStyle(e).opacity),'1');
        await dining.focus();
        await page.keyboard.press('Tab');
        assert.ok(await coffee.evaluate(e=>e.matches(':focus-visible')));
        assert.equal(await page.locator('.homeCollectionStagePhoto[data-collection=coffee]').evaluate(e=>getComputedStyle(e).opacity),'1');
        await page.keyboard.press('Shift+Tab');
        assert.ok(await dining.evaluate(e=>e.matches(':focus-visible')));
        assert.equal(await page.locator('.homeCollectionStagePhoto[data-collection=dining]').evaluate(e=>getComputedStyle(e).opacity),'1');
        const href=await dining.getAttribute('href');
        await page.keyboard.press('Enter');
        await page.waitForURL(base+href);
        report.interactions.push({lang,keyboard:true,hover:true,destination:href});
      }else{
        for(const kind of ['dining','coffee']){
          await page.goto(base+path);
          const link=page.locator(`.homeCollectionChoice[data-collection=${kind}]`),href=await link.getAttribute('href');
          await link.locator('h3').tap();
          await page.waitForURL(base+href);
          report.interactions.push({lang,touch:true,firstTap:true,destination:href});
        }
      }
      await context.close();
    }
  }
  const page=await browser.newPage();
  for(const path of ['/tables-a-manger/','/tables-basses/']){
    await page.goto(base+path);
    assert.ok(await page.locator('.reviewCardCopy .editorialLink').count()>0);
    assert.equal(await page.locator('.reviewCardCopy p').count(),0);
  }
  for(const card of report.pages.find(p=>p.path==='/'&&p.width===1440).cards){
    await page.goto(base);
    await page.locator(`.homeSelectionGrid .editorialLink[href="${card.href}"]`).click();
    await page.waitForURL(base+card.href);
    assert.equal(await page.locator('h1').textContent(),card.name);
  }
  assert.deepEqual(report.errors,[]);
  console.log('Hero, pairs, shared cards, hover, keyboard, first-tap navigation, FR/EN/AR: PASS');
}finally{
  await fs.writeFile(`${out}/verifications.json`,JSON.stringify(report,null,2));
  await browser.close();
}
