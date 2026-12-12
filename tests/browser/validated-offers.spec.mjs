import {test,expect} from '@playwright/test';
import {api,service,ok} from '../local.mjs';
const roots={fr:['/tables-a-manger/','/tables-basses/'],en:['/en/dining-tables/','/en/coffee-tables/'],ar:['/ar/tawilat-taam/','/ar/tawilat-qahwa/']};
const digits=value=>value.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x660)).replace(/[^0-9]/g,'');
for(const lang of ['fr','en','ar'])test('Offres commerciales validées, destination et langue · '+lang,async({page})=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});
  for(const [index,slug,cents]of [[0,'rive-transparente',1700000],[1,'ronde-fumee',700000]]){
   const model=ok(await service.from('models').select('*').eq('slug',slug).eq('status','publie').single());
   const selection={id:model.id,dims:model.config.reference,finish:model.config.finish,duo:false,baseMaterial:'metal',deliveryDestination:'morocco'};
   const result=await api('estimation',selection);expect(result.status).toBe(200);const {snapshot}=await result.json();
   expect(snapshot.startingPriceCents).toBe(cents);expect(snapshot.deliveryIncluded).toBe(true);expect(snapshot.currency).toBe('MAD');
   await page.goto(roots[lang][index]+slug+'/');
   if(slug==='ronde-fumee')await page.locator('.customize select').filter({has:page.locator('option[value="abroad"]')}).selectOption('morocco');
   const amount=page.locator('.estimate strong');await expect.poll(async()=>digits(await amount.innerText())).toBe(String(cents/100));
   expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
   if(slug==='ronde-fumee'){
    const destination=page.locator('.customize select').filter({has:page.locator('option[value="abroad"]')});await destination.selectOption('abroad');
    await expect.poll(async()=>digits(await amount.innerText())).toBe('');await expect(amount).not.toBeEmpty();
    const abroad=await api('estimation',{...selection,deliveryDestination:'abroad'});expect((await abroad.json()).snapshot).toMatchObject({price:null,startingPriceCents:null,deliveryIncluded:false,deliveryDestination:'abroad'});
    const message=new URL(await page.locator('.productInfo a[href^="https://wa.me/"]').getAttribute('href')).searchParams.get('text');expect(digits(message)).not.toContain('7000');
    for(const target of ['en','ar','fr'])if(target!==await page.locator('html').getAttribute('lang')){
     const menu=page.locator('.reviewHeaderActions > .langMenu:visible');await menu.locator('summary').click();await menu.locator('a[lang="'+target+'"]').click();
     await expect(page.locator('html')).toHaveAttribute('lang',target);await expect(destination).toHaveValue('abroad');await expect.poll(async()=>digits(await amount.innerText())).toBe('');
    }
   }
  }
 }
});
