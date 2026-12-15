import {randomUUID} from 'node:crypto';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {models} from '../supabase/demo/catalogue.mjs';
import {api,service,ok,localContainer} from './local.mjs';

// Explicit fictional models for legacy pricing scenarios. Never replace a commercial record.
export async function demoCatalogue(slugs,token,{fixedSlugs=false}={}){
 const created=[],uploaded=[];
 const cleanup=async()=>{
  for(const model of created){
   const current=ok(await service.from('models').select('*').eq('id',model.id).maybeSingle());
   if(current?.status==='publie'){
    const response=await api('admin/modele',{...current,status:'retire'},token);
    if(!response.ok)throw Error('Retrait du modèle fictif impossible');
   }
   execFileSync('docker',['exec','-i',localContainer,'psql','-v','ON_ERROR_STOP=1','-U','postgres'],{input:`begin; delete from public.inquiries where model_id='${model.id}'; delete from benzart.model_revisions where model_id='${model.id}'; delete from public.models where id='${model.id}'; commit;`,stdio:['pipe','pipe','pipe']});
  }
  if(uploaded.length)ok(await service.storage.from('catalogue').remove(uploaded));
 };
 try{
  for(const slug of slugs){
   const source=structuredClone(models.find(m=>m.slug===slug));if(!source)throw Error('Exemple de catalogue absent');
   const id=randomUUID();const row={...source,id,slug:fixedSlugs?slug:`recette-${slug}-${id.slice(0,8)}`,status:'publie',version:0};
   if(ok(await service.from('models').select('id').eq('slug',row.slug)).length)throw Error('Collision de fixture : aucune fiche existante ne sera remplacée');
   for(const image of row.config.images)if((await service.storage.from('catalogue').download(image.path)).error){
    ok(await service.storage.from('catalogue').upload(image.path,fs.readFileSync('supabase/demo/photos/'+image.path),{contentType:'image/webp'}));uploaded.push(image.path);
   }
   const response=await api('admin/modele',row,token);if(!response.ok)throw Error('Création du modèle fictif impossible');created.push(row);
  }
  return{models:created,cleanup};
 }catch(error){await cleanup();throw error}
}
