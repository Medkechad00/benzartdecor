import { randomUUID } from "node:crypto";
import assert from 'node:assert/strict';
import { api,service,ok } from "./local.mjs";

// Historical read fixture only. Local guards in local.mjs prohibit production.
// New cases must use real staff intake, covered separately by Atelier tests.
export async function historicalCatalogue(selection, { phone = "+12025550119", note = "Historical local fixture", language = "fr" } = {}) {
  const estimate = await api("estimation", selection);
  if (!estimate.ok) throw Error("Local estimate failed: " + await estimate.text());
  const { token,snapshot,deliveryLabels } = await estimate.json();
  const response = await api("demande", { key: randomUUID(), channel: "catalogue", phone, note, language, token });
  assert.equal(response.status,410,'public intake stays closed even with a valid estimate');
  const canonical=phone.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x660)).replace(/[\s().-]/g,'').replace(/^00/,'+').replace(/^0(?=[5-7]\d{8}$)/,'+212');
  const model=ok(await service.from('models').select('config').eq('id',selection.id).single());
  const translation=model.config.translations?.[language];
  const labels=language!=='fr'?{wood:translation?.wood,finish:translation?.finishes?.[selection.finish]}:null;
  return ok(await service.from('inquiries').insert({channel:'catalogue',model_id:selection.id,phone:canonical,note,language,source:'direct',landing_path:'/',snapshot:{...snapshot,...(labels?{labels}:{}),...(deliveryLabels?.[language]?{deliveryLabel:deliveryLabels[language]}:{})}}).select('reference').single()).reference;
}
