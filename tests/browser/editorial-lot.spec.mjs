import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {base,client,service,ok,loginAs} from '../local.mjs';
const content=JSON.parse(fs.readFileSync('lib/quote-guide-copy.json','utf8'));
// Resolve the prepared local guide from its commercial identity, without a private generated manifest.
const guide=ok(await service.from('guide_translations').select('guide_id').eq('language','fr').eq('slug',content.fr.slug).single());
guide.id=guide.guide_id;
const languages=['fr','en','ar'];
const routes={fr:{guides:'/guides/',delivery:'/livraison/',project:'/projet-sur-mesure/',rive:'/tables-a-manger/rive-transparente/',ronde:'/tables-basses/ronde-fumee/'},en:{guides:'/en/guides/',delivery:'/en/delivery/',project:'/en/custom-project/',rive:'/en/dining-tables/rive-transparente/',ronde:'/en/coffee-tables/ronde-fumee/'},ar:{guides:'/ar/adilla/',delivery:'/ar/tawsil/',project:'/ar/mashrou-khas/',rive:'/ar/tawilat-taam/rive-transparente/',ronde:'/ar/tawilat-qahwa/ronde-fumee/'}};
const guideURL=lang=>routes[lang].guides+content[lang].slug+'/';
test('Lot éditorial · brouillons privés, publication locale progressive et 18 traductions',async({browser,page,context,request})=>{
 test.setTimeout(600000);
 const {token}=await loginAs('mohamed');await context.addCookies([{name:'bd-access',value:token,url:base}]);
 // Only this lot's local fixture is withdrawn before a repeat of the privacy test.
 for(const row of ok(await service.from('guide_translations').select('language,published').eq('guide_id',guide.id)))if(row.published){
  await page.goto(`/dashboard/guides/${guide.id}/?lang=${row.language}`);
  await page.getByRole('button',{name:'Retirer la traduction',exact:true}).click();
  await expect(page.locator('.guidePublish [role=status]')).toContainText('Traduction retirée',{timeout:90000});
 }
 const rows=ok(await service.from('guide_translations').select('*').eq('guide_id',guide.id));expect(rows).toHaveLength(3);expect(rows.every(r=>r.published===null)).toBeTruthy();
 const anonymous=client();expect(ok(await anonymous.from('published_guides').select('id').eq('id',guide.id))).toHaveLength(0);
 for(const lang of languages){expect((await request.get(guideURL(lang))).status()).toBe(404);const index=await request.get(routes[lang].guides);expect(await index.text()).not.toContain(guideURL(lang));}
 const publicContext=await browser.newContext();const visitor=await publicContext.newPage();
 for(const [i,lang]of languages.entries()){
  await page.goto(`/dashboard/guides/${guide.id}/?lang=${lang}`);await expect(page.getByRole('button',{name:'Publier',exact:true})).toBeEnabled();
  await expect(page.getByLabel('Titre',{exact:true})).toHaveValue(content[lang].content.title);await expect(page.getByLabel('Slug',{exact:true})).toHaveValue(content[lang].slug);
  await expect(page.getByLabel('Titre SEO facultatif',{exact:true})).toHaveValue(content[lang].content.seoTitle);
  expect(await page.getByLabel('Destination interne',{exact:true}).count()).toBe(4);
  await page.getByRole('button',{name:'Publier',exact:true}).click();await expect(page.locator('.guidePublish [role=status]')).toContainText('Traduction publiée',{timeout:90000});
  await visitor.goto(base+guideURL(lang));await expect(visitor.locator('h1')).toHaveText(content[lang].content.title.replace(/ (?=[?!])/g,'\u202f'));
  await expect(visitor).toHaveTitle(content[lang].content.seoTitle);
  await expect(visitor.locator('link[rel=canonical]')).toHaveAttribute('href',base+guideURL(lang));
  expect(await visitor.locator('link[rel=alternate][hreflang]').count()).toBe(i+1);
 }
 await publicContext.close();expect(ok(await service.from('guides').select('id'))).toHaveLength(6);expect(ok(await service.from('guide_translations').select('guide_id'))).toHaveLength(18);
});
for(const lang of languages)for(const width of [390,1440]){
 test(`Éditorial ${lang} ${width} · quatre rendus, liens, ancres et clavier`,async({page},info)=>{
  test.setTimeout(180000);await page.setViewportSize({width,height:900});
  for(const [kind,url] of Object.entries({quote:guideURL(lang),delivery:routes[lang].delivery,rive:routes[lang].rive,ronde:routes[lang].ronde})){
   const r=await page.goto(url);expect(r.status()).toBe(200);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');await expect(page.locator('h1')).toHaveCount(1);
   const id=kind==='delivery'?'access':kind==='rive'?'plateau-en-photos':kind==='ronde'?'devant-le-canape':null;
   if(id){await expect(page.locator('#'+id)).toBeVisible();await page.locator('#'+id).scrollIntoViewIfNeeded();}
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);expect(overflow).toBe(false);
   await page.screenshot({path:`.local/editorial-audit/${kind}-${lang}-${width}.png`,fullPage:true});
   for(const image of await page.locator('.modelEditorialStory img').all())await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
   if(kind==='quote'){
    await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(3);await expect(page.locator('a[href="'+routes[lang].project+'"]')).not.toHaveCount(0);
    await page.locator('a[href="'+routes[lang].delivery+'#access"]').click();await expect(page.locator('#access')).toBeVisible();await expect.poll(()=>page.locator('#access').evaluate(e=>e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
   }else if(kind==='delivery')await expect(page.locator('#access a')).toHaveAttribute('href',guideURL(lang));
   else{const target=kind==='rive'?'#galerie':'#configuration';await page.locator('.modelEditorialStory a').focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(new RegExp(target+'$'));await expect.poll(()=>page.locator(target).evaluate(e=>e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);}
  }
 });
}
test('Éditorial · composition sensible à 768 px',async({page})=>{await page.setViewportSize({width:768,height:1024});for(const lang of languages)for(const url of [routes[lang].delivery,routes[lang].rive,routes[lang].ronde]){await page.goto(url);expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);}});
