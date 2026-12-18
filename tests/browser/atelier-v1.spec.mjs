import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import {api,base,service,loginAs,ok,localContainer} from '../local.mjs';
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dir='.local/atelier-v1';
function cleanup(id){execFileSync('docker',['exec','-i',localContainer,'psql','-X','-U','postgres','-v','ON_ERROR_STOP=1'],{input:`begin; delete from public.deposit_confirmations where acceptance_id in(select id from public.quote_acceptances where inquiry_id='${id}'); delete from public.orders where inquiry_id='${id}'; delete from public.payments where acceptance_id in(select id from public.quote_acceptances where inquiry_id='${id}'); delete from public.atelier_events where inquiry_id='${id}'; delete from public.quote_acceptances where inquiry_id='${id}'; delete from public.inquiries where id='${id}'; delete from benzart.atelier_commands where payload->>'inquiry'='${id}'; commit;`,stdio:['pipe','pipe','pipe']});}
test('Samira complete real UI: manual intake, edit, V1, send, relance, explicit agreement, concurrent deposit, V2, delivery and final receipt',async({page,context})=>{
 test.setTimeout(240000);
 const actor=await loginAs('mohamed'),other=await loginAs('mehdi'),name='Samira — recette complète '+randomUUID().slice(0,6);
 await context.addCookies([{name:'bd-access',value:actor.token,url:base}]);
 await context.route('https://wa.me/**',r=>r.fulfill({body:'Intercepted locally'}));
 await fs.mkdir(dir,{recursive:true});let q,keep=false;
 try{
  await page.goto('/dashboard/');await page.getByRole('link',{name:'Nouvelle demande WhatsApp',exact:false}).click();
  await page.getByLabel('Numéro du client').fill('06 00 00 00 91');await page.getByRole('button',{name:'Rechercher le contact'}).click();
  await expect(page.getByRole('heading',{name:'3. Nouveau dossier'})).toBeVisible();
  const distinct=page.getByRole('checkbox',{name:'J’ai vérifié',exact:false});if(await distinct.count())await distinct.check();
  await page.getByLabel('Nom du contact',{exact:true}).fill(name);
  await page.getByLabel('Modèle ou titre du projet',{exact:true}).fill('Rive transparente — Samira V1');
  await page.getByLabel('Brief du client',{exact:true}).fill('Table pour six personnes — données synthétiques');
  await page.getByLabel('Dimensions convenues').fill('220 × 95 × 75 cm');await page.getByLabel('Finition',{exact:true}).fill('Résine transparente');
  await page.getByLabel('Piètement',{exact:true}).fill('Métal');await page.getByLabel('Pays de livraison').fill('Maroc');await page.getByLabel('Ville de livraison').fill('Rabat');
  await page.getByLabel('Notes internes',{exact:true}).fill('Rez-de-chaussée — note privée');await page.getByRole('button',{name:'Créer le dossier WhatsApp'}).click();
  await expect(page).toHaveURL(/\/dashboard\/demandes\/BD-[A-F0-9]+\/$/);
  const path=new URL(page.url()).pathname,ref=path.split('/')[3];
  q=ok(await service.from('inquiries').select('*').eq('reference',ref).single());const original=structuredClone(q.snapshot);
  await page.getByText('Modifier le projet et les notes',{exact:true}).click();
  const edit=page.locator('.atelierCaseAside > details');
  await edit.getByRole('textbox',{name:'Notes internes',exact:true}).fill('Accès livraison à confirmer — privé');await edit.getByRole('combobox',{name:'Responsable',exact:true}).selectOption(other.id);
  await edit.getByRole('button',{name:'Enregistrer le projet',exact:true}).click();await expect(page.locator('.atelierProse')).toContainText('Accès livraison à confirmer — privé');
  await page.reload();await expect(page.locator('.atelierProse')).toHaveText('Accès livraison à confirmer — privé');
  await page.getByRole('link',{name:'Préparer le devis PDF',exact:true}).click();
  await page.getByLabel('Prix convenu de la table').fill('17000');await page.getByLabel('Frais de livraison').fill('1000');
  await page.getByLabel('Destination et délai convenus').fill('Rabat · 4 à 5 semaines après acompte');await page.getByLabel('Désignation et précisions').fill('Rive transparente · 220 × 95 × 75 cm · résine transparente · métal');
  await page.getByLabel('Acompte (%)',{exact:true}).fill('30');await page.getByRole('button',{name:'Finaliser V1',exact:true}).click();await expect(page).toHaveURL(/version=1$/);
  const paper=await page.locator('.quotePaper').innerText(),v1=ok(await service.from('inquiry_quote_versions').select('*').eq('inquiry_id',q.id).eq('number',1).single());
  expect(paper).not.toContain('privé');await page.pdf({path:dir+'/samira-v1.pdf',format:'A4'});
  await page.goto(path);expect(ok(await service.from('quote_dispatches').select('*').eq('inquiry_id',q.id))).toHaveLength(0);
  let popup=page.waitForEvent('popup');await page.getByRole('region',{name:'Prochaine étape'}).getByRole('link',{name:'Ouvrir WhatsApp',exact:false}).click();await(await popup).close();
  expect(ok(await service.from('quote_dispatches').select('*').eq('inquiry_id',q.id))).toHaveLength(0);
  await page.getByRole('button',{name:'Consigner l’envoi de la V1',exact:true}).click();await page.getByRole('button',{name:'Consigner l’envoi',exact:true}).click();await expect(page.getByText(/Envoi consigné le/)).toBeVisible();
  await page.getByText('Prévoir une relance',{exact:true}).click();await page.getByLabel('Relancer le',{exact:true}).fill(day());await page.getByLabel('Responsable de la relance').selectOption(actor.id);await page.getByRole('button',{name:'Prévoir la relance',exact:true}).click();
  const task=page.locator('[data-follow-up]');await expect(task).toHaveCount(1);
  popup=page.waitForEvent('popup');await task.getByRole('link',{name:'Ouvrir WhatsApp',exact:false}).click();await(await popup).close();
  expect(ok(await service.from('follow_ups').select('state').eq('inquiry_id',q.id).single()).state).toBe('a_faire');
  await task.getByRole('button',{name:'Marquer la relance faite'}).click();await expect(task).toContainText('Faite le');
  const finance=page.getByRole('region',{name:'Accord et paiements'});
  await finance.getByText('Consigner l’accord client',{exact:true}).click();await finance.getByLabel('Version acceptée').selectOption('1');await finance.getByRole('checkbox').check();await finance.getByRole('button',{name:'Enregistrer l’acceptation'}).click();await expect(finance).toContainText('V1 acceptée');
  await finance.getByText('Confirmer l’acompte et créer la commande',{exact:true}).click();await finance.getByRole('textbox',{name:'Montant reçu (MAD)',exact:true}).fill('5400');await finance.getByRole('textbox',{name:'Référence du paiement (facultative)',exact:true}).fill('SAMIRA-DEP-'+q.reference);
  const current=ok(await service.from('inquiries').select('version').eq('id',q.id).single());
  const incoming=page.waitForResponse(r=>r.url().includes('/api/admin/atelier/acompte/')&&r.request().method()==='POST');
  const [,second]=await Promise.all([finance.getByRole('button',{name:'Confirmer l’acompte reçu',exact:true}).click(),api('admin/atelier/acompte',{key:randomUUID(),inquiry:q.id,expected:current.version,receipt:{amount:'5400',receivedOn:day(),method:'virement',reference:'SAMIRA-DEP-'+q.reference}},other.token)]);
  const first=await incoming;expect(first.status()).toBe(200);expect(second.status).toBe(200);expect(await first.json()).toEqual(await second.json());
  const order=ok(await service.from('orders').select('*').eq('inquiry_id',q.id).single());
  expect(ok(await service.from('payments').select('*').eq('acceptance_id',order.acceptance_id))).toHaveLength(1);
  await expect(finance.locator('[data-balance]')).toHaveText(/12[.\s]?600 MAD/);
  await page.goto(path+'devis/');await page.getByLabel('Prix convenu de la table').fill('18000');await page.getByRole('button',{name:'Finaliser V2',exact:true}).click();await expect(page).toHaveURL(/version=2$/);
  expect(ok(await service.from('inquiry_quote_versions').select('*').eq('inquiry_id',q.id).eq('number',1).single())).toEqual(v1);
  await page.goto(path+'devis/?version=1');await expect(page.locator('.quotePaper')).toHaveText(paper,{useInnerText:true});
  await page.goto('/dashboard/commandes/'+order.reference+'/');await expect(page.locator('[data-balance]')).toHaveText(/12[.\s]?600 MAD/);await expect(page.getByRole('heading',{name:'Accord figé · V1'})).toBeVisible();
  for(const state of ['en_fabrication','prete','livraison_planifiee','livree']){
   await page.getByLabel('État de production').selectOption(state);
   if(state==='livraison_planifiee')await page.getByLabel('Livraison planifiée le',{exact:true}).fill(day());
   if(state==='livree'){await page.getByLabel('Livraison effectuée le').fill(day());await page.getByLabel('Échéance du solde').fill(new Date(Date.now()-86400000).toISOString().slice(0,10));}
   await page.getByRole('button',{name:'Enregistrer le suivi de commande'}).click();
   await expect(page.getByRole('button',{name:'Enregistrer le suivi de commande'})).toBeEnabled();
   await expect(page.getByLabel('État de production')).toHaveValue(state);
   await expect(page.locator('[data-balance]')).toHaveText(/12[.\s]?600 MAD/);
   if(state==='livraison_planifiee'){
    await page.goto('/dashboard/?q='+encodeURIComponent(name));await expect(page.getByRole('region',{name:'Livraisons proches'})).toContainText(order.reference);await expect(page.getByRole('region',{name:'Soldes à encaisser'})).toContainText('Échéance à préciser');await page.screenshot({path:dir+'/bureau-delivery-balance.png',fullPage:true});await page.goto('/dashboard/commandes/'+order.reference+'/');
   }
  }
  await page.goto('/dashboard/?q='+encodeURIComponent(name));await expect(page.getByRole('region',{name:'Soldes à encaisser'})).toContainText('En retard depuis');await page.goto('/dashboard/commandes/'+order.reference+'/');
  await page.getByText('Enregistrer un paiement',{exact:true}).click();await page.getByLabel('Montant reçu (MAD)').fill('12600');await page.getByLabel('Référence du paiement (facultative)').fill('SAMIRA-FINAL-'+q.reference);await page.getByRole('button',{name:'Enregistrer le paiement',exact:true}).click();await expect(page.locator('[data-balance]')).toHaveText('0 MAD');
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:dir+'/commande-'+width+'.png',fullPage:true});}
  const mobileControls=[];
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});let reachable=0;
   for(const control of await page.locator('main input,main select,main textarea,main button,main a,main summary').all()){
    if(!await control.isVisible()||!await control.isEnabled())continue;
    await control.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    expect(await control.evaluate(el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('.deskBottomNav').getBoundingClientRect();return r.top>=0&&r.bottom<nav.top&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
    reachable++;
   }
   mobileControls.push({width,reachable});
  }
  await fs.writeFile(dir+'/mobile-controls.json',JSON.stringify(mobileControls,null,2));
  expect(ok(await service.from('inquiries').select('snapshot').eq('id',q.id).single()).snapshot).toEqual(original);
  const state={reference:q.reference,order:order.reference,accepted:ok(await service.from('quote_acceptances').select('*').eq('id',order.acceptance_id).single()),payments:ok(await service.from('payments').select('*').eq('acceptance_id',order.acceptance_id)),orderState:ok(await service.from('orders').select('*').eq('id',order.id).single())};await fs.writeFile(dir+'/samira-state.json',JSON.stringify(state,null,2));
  if(process.env.BENZART_KEEP_ATELIER_FIXTURE==='1'){keep=true;await fs.writeFile(dir+'/fixture.json',JSON.stringify({reference:q.reference,id:q.id,order:order.reference,url:base+path},null,2));}
 }finally{if(q&&!keep)cleanup(q.id);}
});

test('Private PWA: scoped manifest, network-only offline/relaunch, no persistent records, logout clears every open view',async({page,context})=>{
 const actor=await loginAs('mohamed');await context.addCookies([{name:'bd-access',value:actor.token,url:base}]);
 const r=await api('admin/dossier',{key:randomUUID(),phone:'+212600000090',distinctProject:true,details:{project_label:'PWA private sentinel',brief:'Local offline secret'}},actor.token);expect(r.status).toBe(200);const {reference}=await r.json();
 const q=ok(await service.from('inquiries').select('id').eq('reference',reference).single());
 try{
  const path='/dashboard/demandes/'+reference+'/';await page.goto(path);await expect(page.getByRole('heading',{name:'Projet',exact:true})).toBeVisible();
  await page.getByText('Modifier le projet et les notes',{exact:true}).click();await expect(page.locator('.atelierCaseAside').getByRole('combobox',{name:'Responsable',exact:true})).toHaveValue(actor.id);await page.getByText('Modifier le projet et les notes',{exact:true}).click();
  await expect.poll(()=>page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration('/dashboard/');return r?.active?.state||'missing';})).toBe('activated');
  await page.reload();expect(await page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  const manifest=await (await context.request.get('/dashboard/manifest.webmanifest')).json();expect(manifest.scope).toBe('/dashboard/');expect(manifest.start_url).toBe('/dashboard/');expect(manifest.name).toBe('Benzart Atelier');
  expect(await page.evaluate(async()=>({caches:await caches.keys(),dbs:await indexedDB.databases(),storage:Object.keys(localStorage)}))).toEqual({caches:[],dbs:[],storage:[]});
  await context.setOffline(true);await expect(page.locator('.atelierOffline')).toBeVisible();await expect(page.locator('.workshopDesk')).toBeHidden();
  await page.reload();await expect(page.locator('h1')).toContainText('hors ligne');expect(await page.content()).not.toContain('Local offline secret');expect(await page.content()).not.toContain(reference);
  await context.setOffline(false);await page.goto(path);await expect(page.getByRole('heading',{name:'Projet',exact:true})).toBeVisible();
  await page.goto('/dashboard/');await page.goto(path);const second=await context.newPage();await second.goto(path);await expect(second.getByRole('button',{name:'Déconnexion',exact:true}).first()).toBeEnabled();
  await page.getByRole('button',{name:'Déconnexion',exact:true}).first().click();await expect(page).toHaveURL(/connexion/);await expect(second).toHaveURL(/connexion/);
  await page.goBack();await expect(page).toHaveURL(/connexion/);expect(await page.content()).not.toContain('Local offline secret');
  await page.goto('/dashboard/');await expect(page).toHaveURL(/connexion/);
  expect((await api('admin/recherche',{phone:'+212600000090'},actor.token)).status).toBe(401);
  await context.setOffline(true);await page.reload();await expect(page.locator('h1')).toContainText('hors ligne');expect(await page.content()).not.toContain(reference);
  await context.setOffline(false);
 }finally{await context.setOffline(false);cleanup(q.id);}
});
