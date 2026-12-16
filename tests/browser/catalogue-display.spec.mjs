import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {api,base,client,loginAs,ok,service} from '../local.mjs';
import {demoCatalogue} from '../catalogue-fixtures.mjs';
const desk='/dashboard/catalogue/ordre/';
const slugs=(page,selector)=>page.locator(selector).evaluateAll(nodes=>nodes.map(a=>new URL(a.href).pathname.split('/').at(-2)));
const ranked=form=>form.locator('.displayRanks li').evaluateAll(rows=>rows.map(r=>r.dataset.model));
async function saved(form,name){await form.getByRole('button',{name,exact:true}).click();await expect(form.getByRole('status')).toHaveText('Réglage enregistré.');}
async function currentPhoto(stage){const parsed=new URL(await stage.locator('img').getAttribute('src'),base);return(parsed.searchParams.get('url')||parsed.pathname).split('/').at(-1);}

test('Catalogue public · ordre indépendant, FR/AR, photo, repli et accès',async({page,context,browser})=>{
 test.setTimeout(420000);
 const {token}=await loginAs('mohamed');await context.addCookies([{name:'bd-access',value:token,url:base}]);
 const baseline=ok(await service.from('catalogue_display').select('*'));
 const fixtures=await demoCatalogue(['ronde-fumee','cadre-geometrique','ronde-fumee','ronde-fumee'],token);
 const [source,frame,visual,late]=fixtures.models;
 const file=randomUUID()+'.webp';const originalGallery=structuredClone(visual.config.images);
 const visitor=await browser.newContext({baseURL:base});const publicPage=await visitor.newPage();
 const manual=()=>page.getByRole('form',{name:'Sélection d’accueil',exact:true});
 const order=()=>page.getByRole('form',{name:'Tables basses',exact:true});
 const photo=()=>page.getByRole('form',{name:'Photo · Tables basses',exact:true});
 const stage=()=>publicPage.locator('.homeCollectionStagePhoto[data-collection="coffee"]');
 async function write(model,patch){const current=ok(await service.from('models').select('*').eq('id',model.id).single());const r=await api('admin/modele',{...current,...patch},token);expect(r.status,await r.text()).toBe(200);}
 let uploaded=false;
 try{
  ok(await service.storage.from('catalogue').upload(file,await readFile('supabase/demo/photos/ronde-fumee.webp'),{contentType:'image/webp'}));uploaded=true;
  visual.name='Visuel de recette '+visual.id.slice(0,6);visual.config.images=[{...originalGallery[0],path:file,alt:'Photo isolée de recette'},...originalGallery];delete visual.config.translations.ar;delete visual.config.translations.en;
  await write(visual,{name:visual.name,config:visual.config});await write(late,{status:'brouillon'});
  // Establish the automatic starting state inside the test, then restore the actual baseline.
  for(const slot of ['home','coffee-order'])ok(await service.from('catalogue_display').update({model_ids:null}).eq('slot',slot));
  ok(await service.from('catalogue_display').update({photo_model_id:null,photo_path:null}).eq('slot','coffee-photo'));
  await page.goto(desk);await saved(manual(),'Enregistrer la sélection');
  await publicPage.goto('/');const fallback=await currentPhoto(stage());
  await manual().getByRole('radio',{name:'Manuelle',exact:true}).check();
  for(const id of [source.id,frame.id,visual.id]){await manual().getByLabel('Modèle à ajouter').selectOption(id);await manual().getByRole('button',{name:'Ajouter',exact:true}).click();}
  await manual().getByRole('button',{name:'Monter '+visual.name,exact:true}).press('Enter');
  const desired=[source.id,visual.id,frame.id];expect(await ranked(manual())).toEqual(desired);await saved(manual(),'Enregistrer la sélection');
  await publicPage.goto('/');expect(await slugs(publicPage,'.homeSelectionGrid a.reviewCardVisual')).toEqual([source.slug,visual.slug,frame.slug]);
  await publicPage.goto('/ar/');expect(await slugs(publicPage,'.homeSelectionGrid a.reviewCardVisual')).toEqual([source.slug,frame.slug]);
  await page.setViewportSize({width:390,height:844});const lift=order().locator('.displayRanks li[data-model="'+frame.id+'"]').getByRole('button',{name:'Monter '+frame.name,exact:true});
  for(let i=(await ranked(order())).indexOf(frame.id);i>0;i--)await lift.click();await saved(order(),'Enregistrer l’ordre');
  await publicPage.goto('/tables-basses/');expect((await slugs(publicPage,'.modelGrid a.reviewCardVisual'))[0]).toBe(frame.slug);
  const sorted=await slugs(publicPage,'.modelGrid a.reviewCardVisual');await write(late,{status:'publie'});await publicPage.reload();expect(await slugs(publicPage,'.modelGrid a.reviewCardVisual')).toEqual([...sorted,late.slug]);
  await photo().getByLabel('Photo publique').selectOption(visual.id+':'+file);await saved(photo(),'Enregistrer la photo');
  await page.reload();await expect(photo().getByLabel('Photo publique')).toHaveValue(visual.id+':'+file);
  await publicPage.goto('/');expect(await currentPhoto(stage())).toBe(file);
  await publicPage.locator('.homeCollectionChoice[data-collection="coffee"]').hover();await expect(stage()).toHaveCSS('opacity','1');
  await write(visual,{config:{...visual.config,images:originalGallery}});await publicPage.reload();expect(await currentPhoto(stage())).toBe(fallback);
  await write(visual,{config:visual.config});await publicPage.reload();expect(await currentPhoto(stage())).toBe(file);
  await write(visual,{status:'retire'});await publicPage.reload();expect(await currentPhoto(stage())).toBe(fallback);
  expect((await visitor.request.get('/media/'+file)).status()).toBe(404);expect((await visitor.request.get(desk,{maxRedirects:0})).status()).toBe(307);
  expect((await client().from('catalogue_display').update({model_ids:[]}).eq('slot','home')).error?.code).toBe('42501');
 }finally{
  try{
   ok(await service.from('catalogue_display').upsert(baseline));await page.goto(desk);await saved(manual(),'Enregistrer la sélection');
  }finally{await fixtures.cleanup();if(uploaded)ok(await service.storage.from('catalogue').remove([file]));await visitor.close();}
 }
});
