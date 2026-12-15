import assert from 'node:assert/strict';
import {execFileSync,spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {setTimeout as pause} from 'node:timers/promises';
import {chromium,expect} from '@playwright/test';
import {loginAs,ok,service,localContainer} from './local.mjs';
import {models} from '../supabase/demo/catalogue.mjs';
const origin='http://127.0.0.1:3105';
assert.equal(await fetch(origin).then(()=>true,()=>false),false,'Le port 3105 doit être libre.');
const baseline=ok(await service.from('models').select('*'));
const display=ok(await service.from('catalogue_display').select('*').eq('slot','home').single());
const source=models.find(m=>m.slug==='rive-transparente'),id=randomUUID(),photo=id+'.webp',slug='recette-migration-'+id;
assert.ok(!baseline.some(m=>m.id===id));
const config={...structuredClone(source.config),title:'Table de recette locale',description:'Pièce fictive de recette : publication, traductions et retrait.',images:[{...source.config.images[0],path:photo}],prices:[],related:[],duo:null,translations:{en:{...source.config.translations.en,alts:{[photo]:'Local test dining table'}}}};
const locales=[{lang:'fr',home:'/',collection:'/tables-a-manger/'},{lang:'en',home:'/en/',collection:'/en/dining-tables/'},{lang:'ar',home:'/ar/',collection:'/ar/tawilat-taam/'}].map(l=>({...l,model:l.collection+slug+'/'}));
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3105'],{env:{...process.env,SITE_LIVE:'true',SITE_URL:origin},windowsHide:true,stdio:'inherit'});
let browser,context,page,token,uploaded=false,created=false,displayChanged=false;
const get=path=>fetch(origin+path,{redirect:'manual'});
const post=(path,data,access)=>fetch(origin+'/api/'+path+'/',{method:'POST',headers:{origin,'content-type':'application/json',...(access&&{cookie:'bd-access='+access})},body:JSON.stringify(data)});
async function save(status){const previous=ok(await service.from('models').select('version').eq('id',id).maybeSingle());const r=await post('admin/modele',{id,slug,name:'Pièce de recette locale',category:source.category,config,status,version:previous?.version??0},token);assert.equal(r.status,200,await r.text());created=true;}
async function settled(path,matches){const deadline=Date.now()+2000;do{const r=await get(path),text=await r.text();if(matches(r,text))return{response:r,text};await pause(100);}while(Date.now()<deadline);assert.fail('État public non convergé en 2 s : '+path);}
const includes=(html,path)=>html.includes('href="'+path+'"');
async function check(label,available){
 assert.equal((await get('/media/'+photo)).status,available.length?200:404,'Autorisation du média immédiate');
 await settled('/sitemap.xml',(r,text)=>r.status===200&&locales.every(l=>text.includes('<loc>'+origin+l.model+'</loc>')===available.includes(l.lang)));
 for(const locale of locales){const visible=available.includes(locale.lang);
  const home=await settled(locale.home,(r,text)=>r.status===200&&includes(text,locale.model)===visible);
  assert.equal(home.response.headers.get('x-robots-tag'),null);assert.match(home.text,/class="homePhotoHero/);assert.doesNotMatch(home.text,/Client fictif|Fictional customer|عميل افتراضي/);
  await settled(locale.collection,(r,text)=>r.status===200&&includes(text,locale.model)===visible);
  const direct=await settled(locale.model,r=>r.status===(visible?200:404));
  if(visible){assert.ok(direct.text.includes('rel="canonical" href="'+origin+locale.model+'"'));for(const other of locales)assert.equal(new RegExp('hreflang="'+other.lang+'" href="'+origin+other.model+'"','i').test(direct.text),available.includes(other.lang));}
 }
 for(const model of baseline.filter(m=>m.status==='publie'))assert.equal((await get('/'+model.category+'/'+model.slug+'/')).status,200,'Publication existante conservée');
 console.log(label+' : FR/EN/AR, statut, maillage, canonical, hreflang, média et sitemap conformes.');
}
try{
 for(let i=0;i<80;i++){if(server.exitCode!==null)throw Error('Arrêt du serveur de recette');if(await get('/robots.txt').then(r=>r.ok,()=>false))break;await pause(250);}
 const robots=await(await get('/robots.txt')).text();assert.match(robots,/Disallow: \/dashboard\//);assert.doesNotMatch(robots,/^Disallow: \/$/m);
 const desk=await get('/dashboard/');assert.equal(desk.status,307);assert.match(desk.headers.get('x-robots-tag'),/noindex/);assert.equal((await post('admin/modele',{})).status,401);
 for(const[from,to]of [['/en/dining-table-dimensions/','/en/guides/dining-table-dimensions/'],['/en/coffee-table-dimensions/','/en/guides/coffee-table-dimensions/'],['/ar/maqasat/','/ar/adilla/maqasat/'],['/ar/maqasat-tawilat-qahwa/','/ar/adilla/maqasat-tawilat-qahwa/'],['/dimensions-table-a-manger/','/guides/dimensions-table-a-manger/'],['/dimensions-table-basse/','/guides/dimensions-table-basse/']]){const r=await get(from+'?source=recette');assert.equal(r.status,308);assert.equal(r.headers.get('location'),to+'?source=recette');}
 ({token}=await loginAs('mohamed'));ok(await service.storage.from('catalogue').upload(photo,await readFile('supabase/demo/photos/'+source.config.images[0].path),{contentType:'image/webp'}));uploaded=true;
 await save('brouillon');await check('Brouillon',[]);
 for(const model of models){assert.equal((await post('estimation',{id:model.id,dims:model.config.reference,finish:model.config.finish,duo:false})).status,409);}
 await save('publie');
 browser=await chromium.launch({channel:'chrome'});context=await browser.newContext({baseURL:origin,viewport:{width:390,height:844}});await context.addCookies([{name:'bd-access',value:token,url:origin}]);page=await context.newPage();
 await page.goto('/dashboard/catalogue/ordre/');const form=page.getByRole('form',{name:'Sélection d’accueil',exact:true});await form.getByRole('radio',{name:'Manuelle',exact:true}).check();await form.getByLabel('Modèle à ajouter').selectOption(id);await form.getByRole('button',{name:'Ajouter',exact:true}).click();await form.getByRole('button',{name:'Enregistrer la sélection',exact:true}).click();await expect(form.getByRole('status')).toHaveText('Réglage enregistré.');displayChanged=true;
 await check('Publication FR/EN',['fr','en']);
 config.translations.ar={...source.config.translations.ar,alts:{[photo]:'طاولة اختبار محلي'}};await save('publie');await check('Ajout AR',['fr','en','ar']);
 const quote=await post('estimation',{id,dims:config.reference,finish:config.finish,duo:false});assert.equal(quote.status,200);assert.equal((await quote.json()).snapshot.price,null);
 for(const width of [390,1440])for(const locale of locales){await page.setViewportSize({width,height:900});await page.goto(locale.home);const image=page.locator('img.homePhotoHeroImage');await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);}
 await page.goto(locales[1].model+'?format=compare&longueur=215&largeur=95&hauteur=75');await expect(page.locator('.measureGrid input').first()).toHaveValue('215');await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',origin+locales[1].model);
 const menu=page.locator('.reviewHeaderActions > .langMenu:visible');await menu.locator('summary').click();await menu.locator('a[lang="ar"]').click();await expect(page).toHaveURL(origin+locales[2].model);await expect(page.locator('.measureGrid input').first()).toHaveValue('215');
 await save('retire');await check('Retrait',[]);
 console.log('Production simulée : cycle modèle et traduction, paramètres et hero approuvé à 390/1440 px validés.');
}finally{
 try{
  if(created){const row=ok(await service.from('models').select('status').eq('id',id).single());if(row.status==='publie')await save('retire');}
  if(displayChanged){ok(await service.from('catalogue_display').upsert(display));await page.goto('/dashboard/catalogue/ordre/');const form=page.getByRole('form',{name:'Sélection d’accueil',exact:true});await form.getByRole('button',{name:'Enregistrer la sélection',exact:true}).click();await expect(form.getByRole('status')).toHaveText('Réglage enregistré.');}
  if(created)execFileSync('docker',['exec','-i',localContainer,'psql','-v','ON_ERROR_STOP=1','-U','postgres'],{input:`begin; delete from public.inquiries where model_id='${id}'; delete from benzart.model_revisions where model_id='${id}'; delete from public.models where id='${id}'; commit;`,stdio:['pipe','pipe','pipe']});
  if(uploaded)ok(await service.storage.from('catalogue').remove([photo]));
 }finally{await browser?.close();server.kill();}
}
