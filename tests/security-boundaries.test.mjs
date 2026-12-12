import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHmac} from 'node:crypto';
import {api,base,loginAs,client} from './local.mjs';

test('Frontières HTTP : origine, JSON borné, formats et taille des photos',async()=>{
 for(const origin of ['https://example.invalid','null'])assert.equal((await api('demande',{},undefined,{origin})).status,403);
 const large=await api('estimation',{padding:'x'.repeat(65000)});assert.equal(large.status,413);assert.match(large.headers.get('cache-control'),/no-store/);
 const malformed=await fetch(base+'/api/estimation/',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:'{'});assert.equal(malformed.status,400);
 for(const input of [{type:'image/svg+xml',size:100},{type:'image/webp',size:8*1024*1024+1}])assert.equal((await api('photo/reserver',input)).status,400);
 assert.equal((await api('admin/modele',{})).status,401);
});

test('Session expirée : refus Auth, RLS et opération atelier',async()=>{
 const {token}=await loginAs('mohamed');
 let output;try{output=execFileSync(process.execPath,['node_modules/supabase/dist/supabase.js','status','-o','env'],{encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch{throw Error('Impossible de lire la configuration JWT de la seule pile locale.');}
 const secret=output.match(/^JWT_SECRET="?([^"\r\n]+)"?$/m)?.[1];assert.ok(secret,'Clé de signature locale disponible');
 const [header,payload]=token.split('.');const claims=JSON.parse(Buffer.from(payload,'base64url'));claims.exp=Math.floor(Date.now()/1000)-120;
 const body=header+'.'+Buffer.from(JSON.stringify(claims)).toString('base64url');const expired=body+'.'+createHmac('sha256',secret).update(body).digest('base64url');
 assert.ok((await client().auth.getUser(expired)).error);
 assert.ok((await client(undefined,expired).from('inquiries').select('id')).error);
 assert.equal((await api('admin/recherche',{phone:'+12025550164'},expired)).status,401);
});
