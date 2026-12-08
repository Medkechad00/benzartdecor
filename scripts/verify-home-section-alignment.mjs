import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const base='http://127.0.0.1:3010',out='docs/recette/sections-alignement';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={pages:[],errors:[]};
const style='.skip,nextjs-portal{visibility:hidden!important}.collectionGallery:focus-visible{outline:none!important}';
try{
  for(const [path,lang] of [['/','fr'],['/en/','en'],['/ar/','ar']])for(const width of [1440,390]){
    const context=await browser.newContext({viewport:{width,height:width===390?844:900},hasTouch:width===390,isMobile:width===390});
    const page=await context.newPage();
    page.on('pageerror',e=>report.errors.push(e.message));
    await page.goto(base+path);
    await page.evaluate(async()=>{await document.fonts.ready;for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
    const gallery=page.locator('.collectionGallery');
    await gallery.scrollIntoViewIfNeeded();
    await gallery.focus();
    const collection=await page.evaluate(()=>{
      const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,right:r.right};};
      return {width:innerWidth,scroll:document.documentElement.scrollWidth,frame:rect(document.querySelector('.collectionGalleryFrame')),links:[...document.querySelectorAll('.homeCollectionLinks a')].map(rect),lastLabel:rect(document.querySelector('.homeCollectionLinks a:last-child > span')),playing:document.querySelector('.collectionGallery').dataset.playing};
    });
    assert.equal(collection.width,collection.scroll);
    assert.ok(collection.links[1].y>collection.links[0].y);
    if(width===1440){assert.ok(Math.abs(collection.links[1].b-collection.frame.b)<1);assert.ok(Math.abs(collection.lastLabel.b-collection.frame.b)<1);}
    else assert.ok(collection.links[0].y>collection.frame.b);
    assert.equal(await page.locator('.homeTestimonialExampleNote').count(),0);
    const portrait=page.locator('.homeTestimonials');
    const reviews=[];
    for(let i=0;i<3;i++){
      const metric=await portrait.evaluate(e=>{
        const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,right:r.right};};
        const q=e.querySelector('blockquote');
        return {id:e.dataset.projectId,text:q.textContent,photo:rect(e.querySelector('.homeTestimonialPhoto')),quote:rect(q),content:rect(e.querySelector('.homeTestimonialContent')),nav:rect(e.querySelector('.testimonialNav')),card:rect(e.querySelector('article')),fits:q.scrollHeight<=q.clientHeight,attribution:e.querySelector('.homeTestimonialAttribution').textContent};
      });
      assert.ok(metric.fits);
      assert.ok(metric.nav.b<=metric.card.b-8);
      assert.ok(metric.nav.y>=metric.quote.b);
      if(width===1440){
        assert.ok(Math.abs(metric.photo.y-metric.quote.y)<1);
        assert.ok(metric.photo.b-metric.nav.b>=8&&metric.photo.b-metric.nav.b<=16);
        assert.ok(Math.abs(metric.photo.h-metric.content.h)<1);
      }else assert.ok(metric.quote.y>=metric.photo.b);
      reviews.push(metric);
      const id=await portrait.getAttribute('data-project-id');
      await portrait.locator('.testimonialNav button').last().click();
      await expect(portrait).not.toHaveAttribute('data-project-id',id);
    }
    const longest=reviews.reduce((a,b)=>b.quote.h>a.quote.h||b.quote.h===a.quote.h&&b.text.length>a.text.length?b:a);
    for(let i=0;i<3&&await portrait.getAttribute('data-project-id')!==longest.id;i++){
      const id=await portrait.getAttribute('data-project-id');
      await portrait.locator('.testimonialNav button').last().click();
      await expect(portrait).not.toHaveAttribute('data-project-id',id);
    }
    if(lang!=='en')for(const [id,name] of [['collections','collections'],['chez-nos-clients','temoignages']]){
      const image=await page.locator('#'+id).screenshot({style});
      await sharp(image).webp({quality:85}).toFile(`${out}/${lang}-${name}-${width}.webp`);
    }
    if(lang==='fr'&&width===1440){
      await gallery.scrollIntoViewIfNeeded();
      await page.locator('.homeCollectionLinks a').first().focus();
      await expect(gallery).toHaveAttribute('data-playing','true');
      const current=await gallery.getAttribute('data-active-index');
      await expect(gallery).not.toHaveAttribute('data-active-index',current,{timeout:6500});
    }
    report.pages.push({path,lang,width,collection,reviews,longest:longest.id});
    await context.close();
  }
  assert.deepEqual(report.errors,[]);
  report.result='PASS';
  console.log('Alignment, longest testimonials, contained navigation, mobile order and gallery autoplay: PASS');
}finally{
  await fs.writeFile(`${out}/verifications.json`,JSON.stringify(report,null,2));
  await browser.close();
}
