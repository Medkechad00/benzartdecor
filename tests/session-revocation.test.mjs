import {test} from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {TOTP} from 'otpauth';
import {execFileSync} from 'node:child_process';
import {client,service,ok,api,base,localContainer} from './local.mjs';
import {models} from '../supabase/demo/catalogue.mjs';
import {readFileSync} from 'node:fs';

test('Déconnexion : un jeton AAL2 non expiré perd aussi ses droits SQL/RPC et Storage',async()=>{
 const email='session-'+randomUUID()+'@example.test',password=randomUUID(),id=randomUUID(),path=id+'.webp';let user,created=false,uploaded=false;
 try{
  user=ok(await service.auth.admin.createUser({email,password,email_confirm:true})).user;
  ok(await service.from('admin_members').insert({user_id:user.id}));
  const db=client();ok(await db.auth.signInWithPassword({email,password}));const factor=ok(await db.auth.mfa.enroll({factorType:'totp'}));
  const session=ok(await db.auth.mfa.challengeAndVerify({factorId:factor.id,code:new TOTP({secret:factor.totp.secret}).generate()}));const token=session.access_token;
  const privateModel={...structuredClone(models.find(m=>m.slug==='ronde-fumee')),id,slug:'session-'+id,status:'brouillon',version:0};
  ok(await service.storage.from('catalogue').upload(path,readFileSync('supabase/demo/photos/ronde-fumee.webp'),{contentType:'image/webp'}));uploaded=true;
  privateModel.config.images=[{...privateModel.config.images[0],path}];
  assert.equal((await api('admin/modele',privateModel,token)).status,200);created=true;
  assert.equal(ok(await db.rpc('is_admin')),true);
  assert.equal(ok(await db.from('models').select('id').eq('id',privateModel.id)).length,1);
  assert.ok((await db.storage.from('catalogue').download(path)).error);
  const media=()=>fetch(base+'/api/admin/media/?path='+path,{headers:{cookie:'bd-access='+token}});
  const before=await media();assert.equal(before.status,200);await before.body?.cancel();
  const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url'));
  assert.match(claims.session_id,/^[a-f0-9-]{36}$/);
  const deadline=value=>execFileSync('docker',['exec',localContainer,'psql','-XAt','-U','postgres','-v','ON_ERROR_STOP=1','-c',`update auth.sessions set not_after=${value} where id='${claims.session_id}' and user_id='${user.id}'`],{stdio:['ignore','pipe','pipe']});
  deadline("now()-interval '1 second'");assert.equal(ok(await db.rpc('is_admin')),false,'la fin de session bloque aussi un JWT encore valide');
  deadline('null');assert.equal(ok(await db.rpc('is_admin')),true);
  const response=await api('deconnexion',{},token);assert.equal(response.status,200);assert.match(response.headers.get('set-cookie'),/bd-access=/);
  const replay=client(undefined,token);
  assert.ok(JSON.parse(Buffer.from(token.split('.')[1],'base64url')).exp>Date.now()/1000,'le jeton est encore non expiré');
  assert.equal(ok(await replay.rpc('is_admin')),false);
  assert.equal(ok(await replay.from('models').select('id').eq('id',privateModel.id)).length,0);
  assert.ok((await replay.storage.from('catalogue').download(path)).error);
  assert.ok([401,403].includes((await media()).status));
  assert.equal((await api('admin/recherche',{phone:'+12025550164'},token)).status,401);
  assert.ok((await client().auth.refreshSession({refresh_token:session.refresh_token})).error);
  console.log('Session révoquée : API, RPC, RLS et médias privés refusés ; renouvellement impossible.');
 }finally{
  if(created)execFileSync('docker',['exec',localContainer,'psql','-U','postgres','-v','ON_ERROR_STOP=1','-c',`begin; delete from benzart.model_revisions where model_id='${id}'; delete from public.models where id='${id}'; commit;`],{stdio:['ignore','pipe','pipe']});
  if(uploaded)ok(await service.storage.from('catalogue').remove([path]));
  if(user)ok(await service.auth.admin.deleteUser(user.id));
 }
});
