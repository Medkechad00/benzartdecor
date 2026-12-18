import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {api,client,service,loginAs,ok,localContainer} from './local.mjs';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const sql=q=>execFileSync('docker',['exec','-i',localContainer,'psql','-XAt','-U','postgres','-v','ON_ERROR_STOP=1'],{input:q,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim();
const details={display_name:'Samira SQL V1',project_label:'Rive transparente',brief:'Recette locale financière',dimensions:'220 × 95 × 75 cm',finish:'Transparente',base:'Métal',country:'Maroc',city:'Rabat',internal_notes:'Note privée',language:'fr'};
const paper=reference=>({lang:'fr',reference,model:'Rive',recordedEstimate:null,estimateLabel:'Estimation',seller:'Recette',address:'Local',email:'fixture@example.test',demo:true,labels:Array(12).fill('Recette'),depositBasisPoints:3000});
async function fixture(actor){
 const ref=ok(await actor.db.rpc('create_whatsapp_case',{p_key:randomUUID(),p_phone:'+212600000094',p_details:{...details,assigned_to:actor.id},p_distinct:true}));
 const q=ok(await service.from('inquiries').select('*').eq('reference',ref).single());
 ok(await actor.db.rpc('save_atelier_quote',{p_inquiry:q.id,p_expected:0,p_detail:details.dimensions,p_schedule:'Rabat — cinq semaines',p_table:1700000,p_delivery:100000,p_paper:paper(ref),p_deposit:{mode:'percent',basisPoints:3000}}));
 return q;
}
function cleanup(id){sql(`begin; delete from public.deposit_confirmations where acceptance_id in(select id from public.quote_acceptances where inquiry_id='${id}'); delete from public.orders where inquiry_id='${id}'; delete from public.payments where acceptance_id in(select id from public.quote_acceptances where inquiry_id='${id}'); delete from public.atelier_events where inquiry_id='${id}'; delete from public.quote_acceptances where inquiry_id='${id}'; delete from public.inquiries where id='${id}'; delete from benzart.atelier_commands where payload->>'inquiry'='${id}'; commit;`);}
async function request(path,p,actor,status=200){const r=await api('admin/atelier/'+path,p,actor?.token);const b=await r.json();assert.equal(r.status,status,JSON.stringify(b));return b.result;}
const acceptance=(q)=>({key:randomUUID(),inquiry:q.id,version:1,acceptedOn:today(),expected:q.version,confirmed:true});
const receipt=(amount='5400',reference='')=>({amount,receivedOn:today(),method:'virement',reference});
const revision=async id=>ok(await service.from('inquiries').select('version').eq('id',id).single()).version;

test('Orders: explicit acceptance, concurrent atomic deposit, frozen V1, production independent of receipts and zero after final payment',async()=>{
 const actor=await loginAs('mohamed'),other=await loginAs('mehdi'),q=await fixture(actor);
 try{
  const before=structuredClone(q.snapshot),v1=ok(await service.from('inquiry_quote_versions').select('*').eq('inquiry_id',q.id).eq('number',1).single());
  await request('acompte',{key:randomUUID(),inquiry:q.id,expected:q.version,receipt:receipt()},actor,404);
  const accept=acceptance(q),a=await request('acceptation',accept,actor);
  assert.deepEqual(await request('acceptation',{...accept,key:randomUUID(),expected:999},other),a);
  await request('acceptation',{...accept,key:randomUUID(),version:2},other,409);
  const confirm={key:randomUUID(),inquiry:q.id,expected:await revision(q.id),receipt:receipt()};
  const results=await Promise.all([request('acompte',confirm,actor),request('acompte',confirm,actor),request('acompte',{...confirm,key:randomUUID()},other)]);
  assert.deepEqual(results[0],results[1]);assert.deepEqual(results[0],results[2]);
  const order=ok(await service.from('orders').select('*').eq('inquiry_id',q.id).single());
  assert.equal(order.state,'a_lancer');
  assert.equal(ok(await service.from('payments').select('*').eq('acceptance_id',a.acceptanceId)).length,1);
  assert.equal(ok(await service.from('deposit_confirmations').select('*').eq('acceptance_id',a.acceptanceId)).length,1);
  assert.equal(ok(await service.from('atelier_events').select('*').eq('inquiry_id',q.id).eq('kind','deposit_confirmed')).length,1);
  await request('acompte',{...confirm,key:randomUUID(),receipt:receipt('5500')},other,409);
  await request('acompte',{...confirm,receipt:receipt('5500')},actor,409);
  for(const amount of ['0','-1','12600.01','1.001'])await request('paiement',{key:randomUUID(),inquiry:q.id,receipt:receipt(amount)},actor,400);
  await request('paiement',{key:randomUUID(),inquiry:q.id,receipt:receipt()},actor,409);
  await request('dossier',{key:randomUUID(),inquiry:q.id,expected:await revision(q.id),details:{...details,dimensions:'Changed after agreement',assigned_to:other.id,internal_notes:'New note'}},actor);
  assert.deepEqual(ok(await service.from('inquiries').select('snapshot').eq('id',q.id).single()).snapshot,before);
  ok(await actor.db.rpc('save_atelier_quote',{p_inquiry:q.id,p_expected:1,p_detail:'Changed V2',p_schedule:'Rabat',p_table:1800000,p_delivery:100000,p_paper:paper(q.reference),p_deposit:{mode:'fixed',amountCents:540000}}));
  assert.deepEqual(ok(await service.from('inquiry_quote_versions').select('*').eq('inquiry_id',q.id).eq('number',1).single()),v1);
  const accepted=ok(await service.from('quote_acceptances').select('*').eq('id',a.acceptanceId).single());
  assert.equal(accepted.total_cents,1800000);assert.equal(accepted.frozen_quote.agreed_config.dimensions,details.dimensions);
  const balance=async()=>Number(ok(await actor.db.from('atelier_order_balances').select('balance_cents').eq('id',order.id).single()).balance_cents);
  assert.equal(await balance(),1260000);
  let expected=1;const dates={productionDueOn:'',deliveryOn:'',deliveredOn:'',balanceDueOn:''};
  const update=(state,d=dates,status=200)=>request('commande',{key:randomUUID(),order:order.id,expected,state,dates:d,assigned:actor.id},actor,status);
  await update('livree',dates,400);
  await update('en_fabrication');expected++;
  await update('prete');expected++;
  await update('livraison_planifiee',dates,400);
  dates.deliveryOn=today();await update('livraison_planifiee');expected++;
  await update('livree',dates,400);
  dates.deliveredOn=today();await update('livree');expected++;
  assert.equal(await balance(),1260000);
  const final={key:randomUUID(),inquiry:q.id,receipt:receipt('12600','FINAL-'+q.reference)};
  const paymentPair=await Promise.all([request('paiement',final,actor),request('paiement',final,actor)]);
  assert.deepEqual(paymentPair[0],paymentPair[1]);
  assert.equal(await balance(),0);
  await request('paiement',{...final,key:randomUUID()},actor,409);
  await request('paiement',{key:randomUUID(),inquiry:q.id,receipt:receipt('1','EXCESS')},actor,400);
  assert.deepEqual(await request('acompte',{...confirm,key:randomUUID(),expected:1},other),results[0]);
  assert.equal(ok(await service.from('payments').select('*').eq('acceptance_id',a.acceptanceId)).length,2);
  assert.equal(ok(await service.from('orders').select('*').eq('inquiry_id',q.id)).length,1);
  assert.equal(sql(`select count(*) from public.atelier_events where inquiry_id='${q.id}' and kind='deposit_confirmed'`),'1');
 }finally{cleanup(q.id);}
});

test('Partial receipt never starts production; mid-write failure rolls back receipt/order/command; retry succeeds',async()=>{
 const actor=await loginAs('mohamed'),q=await fixture(actor);
 try{
  const a=await request('acceptation',acceptance(q),actor);
  await request('paiement',{key:randomUUID(),inquiry:q.id,receipt:receipt('1000','PARTIAL')},actor);
  const args={key:randomUUID(),inquiry:q.id,expected:await revision(q.id),receipt:null};
  await request('acompte',args,actor,400);
  assert.equal(ok(await service.from('orders').select('*').eq('inquiry_id',q.id)).length,0);
  args.receipt=receipt('4400','COVER');
  sql(`create function benzart.test_deposit_failure() returns trigger language plpgsql as $$ begin if NEW.acceptance_id='${a.acceptanceId}'::uuid then raise exception 'synthetic_mid_write_failure'; end if; return NEW; end $$; create trigger test_deposit_failure before insert on public.deposit_confirmations for each row execute function benzart.test_deposit_failure();`);
  try{await request('acompte',args,actor,503);}finally{sql('drop trigger test_deposit_failure on public.deposit_confirmations; drop function benzart.test_deposit_failure();');}
  assert.equal(ok(await service.from('orders').select('*').eq('inquiry_id',q.id)).length,0);
  assert.equal(ok(await service.from('payments').select('*').eq('acceptance_id',a.acceptanceId)).length,1);
  assert.equal(sql(`select count(*) from benzart.atelier_commands where id='${args.key}'`),'0');
  const o=await request('acompte',args,actor);assert.ok(o.orderId);
  assert.equal(Number(ok(await actor.db.from('atelier_order_balances').select('balance_cents').eq('id',o.orderId).single()).balance_cents),1260000);
 }finally{cleanup(q.id);}
});

test('Financial RLS/RPC/HTTP reject anonymous, non-staff, AAL1, expired and revoked sessions; historical evidence stays historical',async()=>{
 const actor=await loginAs('mohamed'),other=await loginAs('mehdi'),ordinary=await loginAs('visiteur'),aal1=await loginAs('mehdi',{totp:false}),q=await fixture(actor);
 const claims=JSON.parse(Buffer.from(other.token.split('.')[1],'base64url'));
 const tables=['quote_acceptances','orders','payments','deposit_confirmations','atelier_events','atelier_order_balances','atelier_acceptance_balances'];
 const calls={accept_atelier_quote:{p_key:randomUUID(),p_inquiry:q.id,p_number:1,p_accepted_on:today(),p_expected:1},confirm_atelier_deposit:{p_key:randomUUID(),p_inquiry:q.id,p_receipt:null,p_expected:1},record_atelier_payment:{p_key:randomUUID(),p_inquiry:q.id,p_receipt:{amountCents:1,receivedOn:today(),method:'autre'}},update_atelier_order:{p_key:randomUUID(),p_order:randomUUID(),p_expected:1,p_state:'livree',p_dates:{},p_assigned:actor.id},update_atelier_case:{p_key:randomUUID(),p_inquiry:q.id,p_expected:1,p_details:details}};
 async function denied(db,token){for(const t of tables)assert.deepEqual((await db.from(t).select('*')).data||[],[],t);for(const [name,args]of Object.entries(calls))assert.ok((await db.rpc(name,args)).error,name);assert.ok([401,403].includes((await api('admin/atelier/acceptation',acceptance(q),token)).status));}
 try{
  await request('acceptation',acceptance(q),actor);
  for(const person of [{db:client()},ordinary,aal1])await denied(person.db,person.token);
  sql(`update auth.sessions set not_after=now()-interval '1 second' where id='${claims.session_id}';`);
  await denied(other.db,other.token);
  sql(`update auth.sessions set not_after=null where id='${claims.session_id}';`);
  ok(await service.from('admin_members').update({active:false}).eq('user_id',other.id));
  try{await denied(other.db,other.token);}finally{ok(await service.from('admin_members').update({active:true}).eq('user_id',other.id));}
  for(const [table,row] of [['payments',{acceptance_id:randomUUID(),amount_cents:1}],['orders',{inquiry_id:q.id}],['quote_acceptances',{inquiry_id:q.id}]])assert.ok((await actor.db.from(table).insert(row)).error);
  assert.ok((await actor.db.rpc('advance_inquiry',{p_id:q.id,p_version:1,p_status:'acompte'})).error);
  const legacy=ok(await service.from('inquiries').insert({channel:'inspiration',phone:'+212600000093',snapshot:{dimensions:'Historical'},source:'instagram',landing_path:'/',status:'acompte',deposit_received_at:new Date().toISOString()}).select('*').single());
  try{
   assert.equal(ok(await actor.db.from('quote_acceptances').select('*').eq('inquiry_id',legacy.id)).length,0);
   assert.equal(ok(await actor.db.from('orders').select('*').eq('inquiry_id',legacy.id)).length,0);
   assert.equal(ok(await actor.db.from('inquiries').select('*').eq('id',legacy.id).single()).source,'instagram');
  }finally{ok(await service.from('inquiries').delete().eq('id',legacy.id));}
 }finally{sql(`update auth.sessions set not_after=null where id='${claims.session_id}';`);cleanup(q.id);}
});

test('Receipt aggregate remains exact beyond the Supabase 1000-row response limit',async()=>{
 const actor=await loginAs('mohamed'),q=await fixture(actor);
 try{
  const a=await request('acceptation',acceptance(q),actor);
  const rows=Array.from({length:1001},(_,n)=>({acceptance_id:a.acceptanceId,amount_cents:100,received_on:today(),method:'autre',reference:'synthetic-'+n,fingerprint:randomUUID(),created_by:actor.id,actor_name:'Recette volume'}));
  for(let i=0;i<rows.length;i+=500)ok(await service.from('payments').insert(rows.slice(i,i+500)));
  assert.equal(ok(await actor.db.from('payments').select('id').eq('acceptance_id',a.acceptanceId)).length,1000);
  const aggregate=ok(await actor.db.from('atelier_acceptance_balances').select('*').eq('id',a.acceptanceId).single());
  assert.equal(Number(aggregate.paid_cents),100100);assert.equal(Number(aggregate.balance_cents),1699900);
 }finally{cleanup(q.id);}
});
