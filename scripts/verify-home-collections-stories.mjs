import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const base='http://127.0.0.1:3010',out='docs/recette/collections-temoignages';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={pages:[],interactions:[],errors:[]};
const captureStyle='.skip,nextjs-portal{visibility:hidden!important}.collectionGallery:focus-visible{outline:none!important}';
async function ready(page){
  await page.evaluate(async()=>{
    await document.fonts.ready;
    for(const image of document.images)image.loading='eager';
    await Promise.all([...document.images].map(image=>image.decode().catch(()=>{})));
  });
}
async function index(gallery){return Number(await gallery.getAttribute('data-active-index'));}
try{
  for(const [path,lang] of [['/','fr'],['/en/','en'],['/ar/','ar']]){
    for(const width of [1440,390]){
      const context=await browser.newContext({viewport:{width,height:width===390?844:900},hasTouch:width===390,isMobile:width===390});
      const page=await context.newPage();
      page.on('pageerror',error=>report.errors.push(error.message));
      assert.equal((await page.goto(base+path)).status(),200);
      await ready(page);
      const gallery=page.locator('.collectionGallery');
      assert.equal(await index(gallery),0,'The coffee-table scene opens the gallery');
      assert.ok((await gallery.locator('.isActive img').getAttribute('src')).includes('ronde-fumee'));
      await gallery.scrollIntoViewIfNeeded();
      await gallery.focus();
      await expect(gallery).toHaveAttribute('data-playing','false');
      const metrics=await page.evaluate(()=>{
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom};};
        const photo=document.querySelector('.homeTestimonialPhoto'),quote=document.querySelector('.homeTestimonialWords blockquote');
        return {lang:document.documentElement.lang,dir:document.documentElement.dir,width:innerWidth,scroll:document.documentElement.scrollWidth,
          links:[...document.querySelectorAll('.homeCollectionLinks a')].map(e=>({label:e.textContent,href:e.getAttribute('href'),rect:rect(e)})),
          frame:rect(document.querySelector('.collectionGalleryFrame')),
          photos:[...document.querySelectorAll('.collectionGallerySlide img')].map(e=>({src:e.getAttribute('src'),loaded:e.naturalWidth>0})),
          title:document.querySelector('#clients-heading').textContent,quote:quote.textContent,quoteBox:rect(quote),photoBox:rect(photo),
          quoteFits:quote.scrollHeight<=quote.clientHeight,
          attribution:document.querySelector('.homeTestimonialAttribution').textContent,
          note:document.querySelector('.homeTestimonialExampleNote').textContent,
        };
      });
      assert.equal(metrics.lang,lang);
      assert.equal(metrics.dir,lang==='ar'?'rtl':'ltr');
      assert.equal(metrics.width,metrics.scroll);
      assert.equal(metrics.links.length,2);
      assert.ok(metrics.photos.every(photo=>photo.loaded));
      assert.ok(metrics.quoteFits);
      assert.ok(metrics.note.length>30);
      assert.equal(await page.locator('.homeTestimonialWords blockquote').count(),1);
      assert.ok(await page.locator('.homeTestimonialWords .editorialLink').count());
      if(width===390){
        const separation=metrics.quoteBox.y-metrics.photoBox.b;
        assert.ok(separation>=0&&separation<=24);
      }else{
        assert.ok(metrics.photoBox.w>metrics.quoteBox.w*1.45);
        assert.ok(Math.abs(metrics.links[0].rect.y-metrics.links[1].rect.y)<1);
      }
      report.pages.push({path,...metrics});
      if(lang!=='en'){
        for(const [id,name] of [['collections','collections'],['chez-nos-clients','temoignages']]){
          const image=await page.locator('#'+id).screenshot({style:captureStyle});
          await sharp(image).webp({quality:85}).toFile(`${out}/${lang}-${name}-${width}.webp`);
        }
      }
      const portrait=page.locator('.homeTestimonials');
      const firstId=await portrait.getAttribute('data-project-id');
      const firstQuote=await portrait.locator('blockquote').textContent();
      const firstPhoto=await portrait.locator('.homeTestimonialPhoto img').getAttribute('src');
      await portrait.locator('.testimonialNav button').last().click();
      await expect(portrait).not.toHaveAttribute('data-project-id',firstId);
      assert.notEqual(await portrait.locator('blockquote').textContent(),firstQuote);
      assert.notEqual(await portrait.locator('.homeTestimonialPhoto img').getAttribute('src'),firstPhoto);
      assert.ok((await portrait.locator('.homeTestimonialPhoto img').getAttribute('src')).includes('ronde-fumee'));
      assert.ok((await portrait.locator('.editorialLink').getAttribute('href')).includes('ronde-fumee'));
      const secondId=await portrait.getAttribute('data-project-id');
      if(lang==='fr'&&width===1440){
        await page.waitForTimeout(5400);
        assert.equal(await portrait.getAttribute('data-project-id'),secondId,'Testimonials never advance automatically');
      }
      report.interactions.push({lang,width,manualTestimonials:true,photoAndQuoteTogether:true});
      for(const link of metrics.links){
        await page.goto(base+path);
        const destination=page.locator(`.homeCollectionLinks a[href="${link.href}"]`);
        if(width===390)await destination.tap();else await destination.click();
        await page.waitForURL(base+link.href);
        report.interactions.push({lang,width,firstActivation:true,destination:link.href});
      }
      await context.close();
    }
  }

  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto(base);
  await ready(page);
  const gallery=page.locator('.collectionGallery');
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery).toHaveAttribute('data-playing','true');
  const frame=await gallery.locator('.collectionGalleryFrame').boundingBox();
  const started=Date.now();
  await page.waitForTimeout(4100);
  assert.equal(await index(gallery),0);
  await expect(gallery).toHaveAttribute('data-active-index','1',{timeout:3000});
  const elapsed=Date.now()-started;
  assert.ok(elapsed>=4800&&elapsed<7500);
  const after=await gallery.locator('.collectionGalleryFrame').boundingBox();
  assert.equal(after.width,frame.width);
  assert.equal(after.height,frame.height);
  assert.equal(await gallery.locator('.isActive').evaluate(e=>getComputedStyle(e).transitionProperty),'opacity');
  assert.equal(await gallery.locator('.isActive').evaluate(e=>getComputedStyle(e).transitionDuration),'0.25s');
  await gallery.locator('.galleryPlayback').click();
  await expect(gallery.locator('.galleryPlayback')).toHaveAttribute('aria-pressed','true');
  await page.locator('.homeCollectionLinks a').first().focus();
  const stopped=await index(gallery);
  await page.waitForTimeout(5400);
  assert.equal(await index(gallery),stopped);
  await gallery.locator('.galleryPlayback').click();
  await page.locator('.homeCollectionLinks a').first().focus();
  await expect(gallery).toHaveAttribute('data-playing','true');
  await expect(gallery).not.toHaveAttribute('data-active-index',String(stopped),{timeout:6500});
  await gallery.focus();
  const focused=await index(gallery);
  await page.waitForTimeout(5400);
  assert.equal(await index(gallery),focused);
  await expect(gallery).toHaveAttribute('data-playing','false');
  report.interactions.push({rotationMs:elapsed,stableFrame:true,opacityFadeMs:250,pauseResume:true,focusSuspension:true});
  await page.close();

  const reduced=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const quiet=await reduced.newPage();
  await quiet.goto(base);
  await ready(quiet);
  const still=quiet.locator('.collectionGallery');
  await still.scrollIntoViewIfNeeded();
  await quiet.waitForTimeout(5400);
  await expect(still).toHaveAttribute('data-active-index','0');
  await expect(still).toHaveAttribute('data-playing','false');
  assert.equal(await still.locator('.galleryPlayback').count(),0);
  await still.locator('.projectNav button').last().click();
  await expect(still).toHaveAttribute('data-active-index','1');
  assert.equal(await still.locator('.isActive').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
  report.interactions.push({reducedMotion:true,noAutoplay:true,noFade:true,manualPhotosAvailable:true});
  await reduced.close();
  assert.deepEqual(report.errors,[]);
  console.log('FR/EN/AR, desktop/mobile, destinations, gallery rotation/pause/focus/reduced motion and complete manual testimonials: PASS');
}finally{
  await fs.writeFile(`${out}/verifications.json`,JSON.stringify(report,null,2));
  await browser.close();
}
