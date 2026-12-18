import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { TOTP } from 'otpauth';
import { api, base, client, service, loginAs, ok, localContainer, keys } from './local.mjs';
const sql = q => execFileSync('docker',['exec','-i',localContainer,'psql','-XAt','-U','postgres','-v','ON_ERROR_STOP=1'],{input:q,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim();
const post = async (action, payload, cookie='') => {
  const r = await fetch(base+'/api/'+action+'/',{method:'POST',headers:{origin:base,'content-type':'application/json',cookie},body:JSON.stringify(payload)});
  return {status:r.status, body:await r.json(), cookie:r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ')};
};
const resetLimits=()=>{const buckets=['recovery','activation','auth','totp'].flatMap(kind=>['local','unknown','127.0.0.1'].map(ip=>createHmac('sha256',keys.sign).update(kind+':'+ip).digest('base64url')));sql(`delete from benzart.rate_windows where bucket in (${buckets.map(s=>`'${s}'`).join(',')})`);};
async function synthetic(label) {
 const email=label+'-'+randomUUID()+'@example.test', password='Synthetic-'+randomUUID();
 const user=ok(await service.auth.admin.createUser({email,password,email_confirm:true})).user;
 return {email,password,id:user.id};
}
test('Staff management: action and data permissions, pending invitations, concurrent retries, conflicts, password and AAL2 onboarding',async()=>{
 resetLimits(); const manager=await loginAs('mohamed'),regular=await loginAs('mehdi'),aal1=await loginAs('mohamed',{totp:false}),outsider=await loginAs('visiteur');
 const key=randomUUID(),email='invitation-'+key+'@example.test',payload={key,email,name:'دعوة Atelier',confirmed:true};let uid;
 try {
  for(const actor of [null,regular,aal1,outsider]){
   const r=await api('admin/equipe/inviter',payload,actor?.token);assert.ok([401,403].includes(r.status));
   const c=actor?.db||client();assert.deepEqual((await c.from('staff_invitations').select('*')).data||[],[]);
   assert.ok((await c.rpc('reserve_staff_invitation',{p_key:key,p_email:email,p_name:payload.name})).error);
   assert.ok((await c.rpc('finish_staff_password',{p_user:manager.id,p_invitation:false})).error);
  }
  const results=await Promise.all([api('admin/equipe/inviter',payload,manager.token),api('admin/equipe/inviter',payload,manager.token)]);
  for(const r of results)assert.equal(r.status,200,JSON.stringify(await r.clone().json()));
  const row=ok(await service.from('staff_invitations').select('*').eq('id',key).single());
  assert.equal(row.state,'sent');uid=row.user_id;assert.ok(uid);
  assert.equal(ok(await service.from('admin_members').select('active,can_manage_staff').eq('user_id',uid).single()).active,false);
  assert.equal((await api('admin/equipe/inviter',{...payload,email:'conflict@example.test'},manager.token)).status,409);
  const retry=await api('admin/equipe/inviter',{...payload,key:randomUUID()},manager.token);assert.equal(retry.status,200);
  assert.equal(ok(await service.from('staff_management_events').select('id').eq('invitation_id',key).eq('action','invitation_sent')).length,1);
  // Generate a synthetic test link only; real request above delivered through Mailpit.
  const link=ok(await service.auth.admin.generateLink({type:'invite',email,options:{redirectTo:base+'/dashboard/activation/',data:{atelier_invitation_id:key}}}));
  const exchanged=await post('activation/lien',{token:link.properties.hashed_token,type:'invite'});assert.equal(exchanged.status,200,JSON.stringify(exchanged.body));
  assert.equal(exchanged.body.mfaRequired,false);assert.ok(exchanged.cookie.includes('bd-setup='));assert.ok(!exchanged.cookie.includes('bd-access='));
  const reused=await post('activation/lien',{token:link.properties.hashed_token,type:'invite'});assert.equal(reused.status,400);
  const password='Chosen-'+randomUUID();assert.equal((await post('activation',{password},exchanged.cookie)).status,200);
  const member=ok(await service.from('admin_members').select('active').eq('user_id',uid).single());assert.equal(member.active,false);
  const c=client(),signed=ok(await c.auth.signInWithPassword({email,password}));assert.equal(ok(await c.rpc('is_admin')),false);
  assert.ok((await c.rpc('finish_staff_onboarding')).error);assert.deepEqual((await c.from('inquiries').select('id')).data,[]);
  const first=await post('connexion',{email,password});assert.equal(first.status,200,JSON.stringify(first.body));assert.ok(first.body.uri);
  const secret=new URL(first.body.uri).searchParams.get('secret');
  const verified=await post('verification',{code:new TOTP({secret}).generate()},first.cookie);assert.equal(verified.status,200,JSON.stringify(verified.body));assert.ok(verified.cookie.includes('bd-access='));
  const enrolled=ok(await service.from('admin_members').select('active,can_manage_staff').eq('user_id',uid).single());assert.deepEqual(enrolled,{active:true,can_manage_staff:false});
 }finally{
  sql(`delete from public.staff_management_events where invitation_id='${key}'; delete from public.staff_invitations where id='${key}';`);
  if(uid){ok(await service.from('admin_members').delete().eq('user_id',uid));ok(await service.auth.admin.deleteUser(uid));}
 }
});
test('Recovery: same known/unknown response, mail, signed setup, TOTP retained, consumed links, revoked sessions and old password denied',async()=>{
 resetLimits();const u=await synthetic('recovery');let oldToken;
 try{
  ok(await service.from('admin_members').insert({user_id:u.id,active:true}));
  const c=client();ok(await c.auth.signInWithPassword({email:u.email,password:u.password}));
  const factor=ok(await c.auth.mfa.enroll({factorType:'totp',friendlyName:'Synthetic recovery'}));
  oldToken=ok(await c.auth.mfa.challengeAndVerify({factorId:factor.id,code:new TOTP({secret:factor.totp.secret}).generate()})).access_token;
  const known=await post('recuperation',{email:u.email}),unknown=await post('recuperation',{email:'unknown-'+randomUUID()+'@example.test'});
  assert.equal(known.status,200);assert.deepEqual(known.body,unknown.body);
  const mail=await (await fetch(process.env.MAILPIT_URL+'/api/v1/search?query='+encodeURIComponent('to:'+u.email))).json();
  assert.ok(mail.messages.length>0,'Recovery email delivered to local catcher');
  const message=await (await fetch(process.env.MAILPIT_URL+'/api/v1/message/'+mail.messages[0].ID)).json();
  assert.match(message.HTML,/#token_hash=/);assert.match(message.HTML,/type=recovery/);
  assert.equal((await post('recuperation',{email:u.email,redirectTo:'https://untrusted.example/'})).status,400);
  const link=ok(await service.auth.admin.generateLink({type:'recovery',email:u.email}));
  const exchanged=await post('activation/lien',{token:link.properties.hashed_token,type:'recovery'});assert.equal(exchanged.status,200,JSON.stringify(exchanged.body));assert.equal(exchanged.body.mfaRequired,true);
  assert.equal((await post('activation/session',{},exchanged.cookie+'tampered')).status,401);
  const password='New-password-'+randomUUID();assert.equal((await post('activation',{password},exchanged.cookie)).status,400);
  const changed=await post('activation',{password,code:new TOTP({secret:factor.totp.secret}).generate()},exchanged.cookie);assert.equal(changed.status,200,JSON.stringify(changed.body));
  assert.equal(ok(await client(undefined,oldToken).rpc('is_admin')),false);
  assert.ok((await client().auth.signInWithPassword({email:u.email,password:u.password})).error);
  assert.equal((await post('activation/lien',{token:link.properties.hashed_token,type:'recovery'})).status,400);
  const fresh=client();ok(await fresh.auth.signInWithPassword({email:u.email,password}));assert.equal(ok(await fresh.rpc('is_admin')),false);
  assert.equal(ok(await fresh.auth.mfa.listFactors()).totp.filter(f=>f.status==='verified')[0].id,factor.id);
  ok(await fresh.auth.mfa.challengeAndVerify({factorId:factor.id,code:new TOTP({secret:factor.totp.secret}).generate()}));assert.equal(ok(await fresh.rpc('is_admin')),true);
 }finally{
  sql(`delete from public.staff_management_events where target_user_id='${u.id}';`);ok(await service.from('admin_members').delete().eq('user_id',u.id));ok(await service.auth.admin.deleteUser(u.id));
 }
});
test('Expired recovery links, expired invitations, provider failure, explicit retry and request quota fail safely',async()=>{
 resetLimits(); const manager=await loginAs('mohamed'),u=await synthetic('expired'),key=randomUUID(),email='failure-'+key+'@example.test';let invited;
 try{
  ok(await service.from('admin_members').insert({user_id:u.id,active:true}));
  const link=ok(await service.auth.admin.generateLink({type:'recovery',email:u.email}));
  sql(`update auth.users set recovery_sent_at=now()-interval '2 days' where id='${u.id}'`);
  assert.equal((await post('activation/lien',{token:link.properties.hashed_token,type:'recovery'})).status,400);
  const payload={key,email,name:'Synthetic retry',confirmed:true};
  execFileSync('docker',['stop','supabase_inbucket_'+localContainer.replace('supabase_db_','')],{stdio:'ignore'});
  try {const r=await api('admin/equipe/inviter',payload,manager.token);assert.equal(r.status,200);assert.equal((await r.json()).state,'delivery_failed');}
  finally{execFileSync('docker',['start','supabase_inbucket_'+localContainer.replace('supabase_db_','')],{stdio:'ignore'});}
  const retry=await api('admin/equipe/inviter',payload,manager.token);assert.equal(retry.status,200);assert.equal((await retry.json()).state,'sent');
  const row=ok(await service.from('staff_invitations').select('*').eq('id',key).single());invited=row.user_id;
  ok(await service.from('staff_invitations').update({expires_at:new Date(Date.now()-1000).toISOString()}).eq('id',key));
  const invitation=ok(await service.auth.admin.generateLink({type:'invite',email,options:{data:{atelier_invitation_id:key}}}));
  assert.equal((await post('activation/lien',{token:invitation.properties.hashed_token,type:'invite'})).status,403);
  assert.equal((await(await api('admin/equipe/inviter',payload,manager.token)).json()).state,'expired');
  // A manager may renew even after password setup was abandoned before TOTP.
  ok(await service.from('staff_invitations').update({state:'password_set',sent_at:new Date(Date.now()-120000).toISOString()}).eq('id',key));
  const renewed=await api('admin/equipe/inviter',{...payload,resend:true},manager.token);assert.equal(renewed.status,200);assert.equal((await renewed.json()).state,'sent');
  for(let n=0;n<6;n++)assert.equal((await post('recuperation',{email:'quota-'+randomUUID()+'@example.test'})).status,200);
  assert.equal((await post('recuperation',{email:'quota-more@example.test'})).status,429);
 }finally{
  sql(`delete from public.staff_management_events where invitation_id='${key}' or target_user_id='${u.id}';delete from public.staff_invitations where id='${key}'`);
  for(const id of [u.id,invited].filter(Boolean)){ok(await service.from('admin_members').delete().eq('user_id',id));ok(await service.auth.admin.deleteUser(id));}
  resetLimits();
 }
});
test('Invitation manager capability, expired session and revoked session are checked again in action, RPC, RLS and private routes',async()=>{
 const u=await synthetic('manager-guards');
 try{
  ok(await service.from('admin_members').insert({user_id:u.id,active:true,can_manage_staff:true}));
  const c=client();ok(await c.auth.signInWithPassword({email:u.email,password:u.password}));
  const f=ok(await c.auth.mfa.enroll({factorType:'totp',friendlyName:'Synthetic manager guard'}));
  const token=ok(await c.auth.mfa.challengeAndVerify({factorId:f.id,code:new TOTP({secret:f.totp.secret}).generate()})).access_token;
  const session=JSON.parse(Buffer.from(token.split('.')[1],'base64url')).session_id;
  const payload={key:randomUUID(),email:'denied-'+randomUUID()+'@example.test',name:'Denied',confirmed:true};
  async function denied(){
   assert.ok([401,403].includes((await api('admin/equipe/inviter',payload,token)).status));
   assert.ok((await c.rpc('reserve_staff_invitation',{p_key:payload.key,p_email:payload.email,p_name:payload.name})).error);
   assert.deepEqual((await c.from('staff_invitations').select('*')).data,[]);
  }
  ok(await service.from('admin_members').update({can_manage_staff:false}).eq('user_id',u.id));await denied();
  ok(await service.from('admin_members').update({can_manage_staff:true}).eq('user_id',u.id));
  sql(`update auth.sessions set not_after=now()-interval '1 second' where id='${session}'`);await denied();
  sql(`update auth.sessions set not_after=null where id='${session}'`);
  ok(await service.auth.admin.signOut(token,'local'));await denied();
  for(const route of ['/dashboard/','/dashboard/reglages/equipe/','/dashboard/demandes/BD-00000000000000/devis/?version=1']){
   const r=await fetch(base+route,{redirect:'manual',headers:{cookie:'bd-access='+token}});assert.equal(r.status,307);assert.match(r.headers.get('location'),/dashboard\/connexion/);
  }
 }finally{ok(await service.from('admin_members').delete().eq('user_id',u.id));ok(await service.auth.admin.deleteUser(u.id));}
});
