import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

// Render the real component with explicit fixtures in an isolated browser DOM.
// This does not publish or write testimonials to the database.
const require = createRequire(import.meta.url);
async function load(file, dependencies = {}) {
  const source = await fs.readFile(file, 'utf8');
  const {outputText} = ts.transpileModule(source, {compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS}});
  const module = {exports:{}};
  new Function('require','module','exports',outputText)(name=>dependencies[name] ?? require(name),module,module.exports);
  return module.exports;
}
const icons = await load('components/BrandIcons.tsx');
const {StoryProjects} = await load('components/StoryProjects.tsx', {'./BrandIcons':icons});
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage();
const results=[];
try {
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:width===390?844:900});
    await page.goto('http://127.0.0.1:3010/');
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('.homeStories .projectNav button').last().click();
    await page.waitForFunction(()=>document.querySelector('.homeStories .storyName')?.textContent==='Bords naturels');
    for (const count of [1,2]) {
      const projects=Array.from({length:count},(_,i)=>({
        id:`fixture-${i}`,name:'Rive transparente',
        words:React.createElement(React.Fragment,null,
          React.createElement('blockquote',{lang:'fr'},'Citation fictive de recette : nous avons choisi les dimensions pour conserver nos chaises et laisser le passage autour de la table.'),
          React.createElement('p',{className:'storySignature'},'Personne fictive · Recette locale')),
        gallery:React.createElement('div',{className:'workshopProjectPhoto'},React.createElement('img',{src:'/media/rive-transparente.webp',alt:'Photo catalogue utilisée pour la recette',style:{width:'100%',height:'100%',objectFit:'cover'}})),
      }));
      const html=renderToStaticMarkup(React.createElement(StoryProjects,{lang:'fr',projects,sectionHeading:React.createElement('h2',{className:'sectionTitle'},'Avis fictif · contrôle de mise en page')}));
      await page.locator('.homeStories .wrap').evaluate((e,html)=>{e.innerHTML=html;},html);
      await page.locator('.homeStories').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('.homeStories .projectNav').count(),count===1?0:1);
      const quote=await page.locator('.homeStories blockquote').boundingBox();
      const photo=await page.locator('.homeStories .storyVisual').boundingBox();
      const size=await page.locator('.homeStories blockquote').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
      assert.ok(size>=22);
      if(width===390) assert.ok(quote.y+quote.height<=photo.y);
      else assert.ok(quote.x+quote.width<photo.x);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      results.push({width,count,fontSize:size,navigation:count>1,quote,photo});
      await page.locator('.homeStories').screenshot({path:`.local/story-layout-${width}-${count}.png`});
    }
  }
  console.log('Single and multiple testimonial layouts at 390 and 1440: PASS');
} finally {
  await fs.writeFile('docs/recette/home-redesign/story-layout.json',JSON.stringify(results,null,2));
  await browser.close();
}
