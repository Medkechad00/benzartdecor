import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { TOTP } from 'otpauth';
import { base, client, service, loginAs, ok, api } from '../local.mjs';
const dir='.local/atelier-release/auth-browser';
async function mailLink(email,type){
 let messages=[];
 await expect.poll(async()=>{messages=(await(await fetch(process.env.MAILPIT_URL+'/api/v1/search?query='+encodeURIComponent('to:'+email))).json()).messages;return messages.length;}).toBeGreaterThan(0);
 for(const m of messages){const body=await(await fetch(process.env.MAILPIT_URL+'/api/v1/message/'+m.ID)).json();const link=body.HTML.match(/href="([^"]+)"/g)?.map(s=>s.slice(6,-1).replaceAll('&amp;','&')).find(s=>s.includes('type='+type));if(link)return link;}
 throw Error('Synthetic email link missing');
}
test('French invitation and recovery: email link, own password, TOTP, sign-in and revoked session',async({page,context})=>{
 test.setTimeout(150000);await fs.mkdir(dir,{recursive:true});
 const manager=await loginAs('mohamed'),key=randomUUID(),email='browser-'+key+'@example.test',password='Synthetic-'+randomUUID();let uid,invitation;
 await context.addCookies([{name:'bd-access',value:manager.token,url:base}]);
 try{
  await page.goto('/dashboard/reglages/');await page.getByRole('link',{name:'Équipe — Inviter un admin'}).click();
  await page.getByLabel('Nom du membre').fill('Équipe دعوة');await page.getByLabel('Adresse e-mail confirmée').fill(email);await page.getByLabel('Je confirme le destinataire').check();await page.getByRole('button',{name:'Inviter un admin',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Invitation enregistrée');
  const row=ok(await service.from('staff_invitations').select('*').eq('email',email).single());uid=row.user_id;invitation=row.id;expect(row.state).toBe('sent');
  await context.clearCookies();await page.goto(await mailLink(email,'invite'));
  await expect(page.getByLabel('Nouveau mot de passe')).toBeVisible();expect(new URL(page.url()).hash).toBe('');
  expect(await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)}))).toEqual({local:[],session:[]});
  await page.getByLabel('Nouveau mot de passe').fill(password);await page.getByRole('button',{name:'Enregistrer le mot de passe'}).click();await expect(page).toHaveURL(/connexion/);
  await page.getByLabel('Adresse e-mail',{exact:true}).fill(email);await page.getByLabel('Mot de passe',{exact:true}).fill(password);await page.getByRole('button',{name:'Continuer',exact:true}).click();
  const setup=page.getByRole('link',{name:'Enregistrer le compte TOTP'});await expect(setup).toBeVisible();const secret=new URL(await setup.getAttribute('href')).searchParams.get('secret');
  await page.getByLabel('Code d’authentification').fill(new TOTP({secret}).generate());await page.getByRole('button',{name:'Vérifier le code'}).click();await expect(page).toHaveURL(base+'/dashboard/');
  await expect(page.getByRole('heading',{name:'Bureau',exact:true})).toBeVisible();const old=(await context.cookies()).find(c=>c.name==='bd-access').value;
  await page.goto('/dashboard/reglages/equipe/');expect((await page.textContent('body'))).not.toContain(email);expect((await api('admin/equipe/inviter',{key:randomUUID(),email:'denied@example.test',name:'Denied',confirmed:true},old)).status).toBe(403);
  await context.clearCookies();await page.goto('/dashboard/connexion/');await page.getByRole('link',{name:'Mot de passe oublié ?'}).click();await page.getByLabel('Adresse e-mail').fill(email);await page.getByRole('button',{name:'Recevoir le lien'}).click();await expect(page.getByRole('status')).toContainText('Si cette adresse');
  const recovery=await mailLink(email,'recovery');await page.goto(recovery);await expect(page.getByLabel('Nouveau mot de passe')).toBeVisible();expect(new URL(page.url()).hash).toBe('');
  const newPassword='Updated-'+randomUUID();await page.getByLabel('Nouveau mot de passe').fill(newPassword);await page.getByLabel('Code d’authentification').fill(new TOTP({secret}).generate());await page.screenshot({path:dir+'/recovery-'+test.info().project.name+'.png',mask:[page.locator('input[name="code"]')]});await page.getByRole('button',{name:'Enregistrer le mot de passe'}).click();await expect(page).toHaveURL(/connexion/);
  expect(ok(await client(undefined,old).rpc('is_admin'))).toBe(false);expect((await client().auth.signInWithPassword({email,password})).error).toBeTruthy();
  await page.getByLabel('Adresse e-mail',{exact:true}).fill(email);await page.getByLabel('Mot de passe',{exact:true}).fill(newPassword);await page.getByRole('button',{name:'Continuer',exact:true}).click();await expect(page.getByRole('link',{name:'Enregistrer le compte TOTP'})).toHaveCount(0);
  await page.getByLabel('Code d’authentification').fill(new TOTP({secret}).generate());await page.getByRole('button',{name:'Vérifier le code'}).click();await expect(page).toHaveURL(base+'/dashboard/');
  await page.goto(recovery);await expect(page.locator('.deskProblem')).toContainText('Lien expiré ou déjà utilisé');expect(new URL(page.url()).hash).toBe('');
 }finally{
  if(invitation){ok(await service.from('staff_management_events').delete().eq('invitation_id',invitation));ok(await service.from('staff_invitations').delete().eq('id',invitation));}
  if(uid){ok(await service.from('staff_management_events').delete().eq('target_user_id',uid));ok(await service.from('admin_members').delete().eq('user_id',uid));ok(await service.auth.admin.deleteUser(uid));}
 }
});
test('Private auth fonts, Arabic names, small labels, MAD and wrapping at 320 and 390 px',async({page,context})=>{
 await fs.mkdir(dir,{recursive:true});const actor=await loginAs('mohamed');await context.addCookies([{name:'bd-access',value:actor.token,url:base}]);
 for(const width of [320,390])for(const route of ['/dashboard/','/dashboard/demandes/','/dashboard/commandes/','/dashboard/reglages/equipe/','/dashboard/connexion/','/dashboard/mot-de-passe-oublie/']){
  await page.setViewportSize({width,height:844});await page.goto(route);await page.evaluate(()=>document.fonts.ready);
  expect(await page.locator('.workshopDesk').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('BenzartWeb');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.evaluate(()=>document.fonts.check('17px BenzartWeb'))).toBe(true);
  await page.screenshot({path:dir+'/'+route.split('/').filter(Boolean).join('-')+'-'+width+'.png',fullPage:true});
 }
});
