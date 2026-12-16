import { quote, submit } from "../../lib/intake";
import { body, fail, json, quota, sameOrigin } from "../../lib/http";
import { saveQuote } from "../../app/dashboard/(prive)/demandes/[reference]/devis/actions";
import { runFlow } from "./runtime.mjs";
import { phase, traceFlow } from "../../lib/flow-trace";
export async function fetchFlow(request:Request,env:Record<string,string>,_manifest:unknown){
 return runFlow(request,env,()=>traceFlow(request,"flow-write",async()=>{
  try{
   if(request.method!=="POST")return new Response(null,{status:405,headers:{Allow:"POST"}});
   sameOrigin(request);const input=await body(request),path=new URL(request.url).pathname;
   if(path==="/api/estimation/"){await phase("estimate.quota",()=>quota(request,"estimation"));return json(await quote(input))}
   if(path==="/api/demande/")return json(await phase("inquiry.submit",()=>submit(request,input)));
   return json(await saveQuote(input));
  }catch(error){return fail(error)}
 }));
}
