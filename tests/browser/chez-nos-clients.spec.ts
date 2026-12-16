import {test,expect} from '@playwright/test';
import {paths} from '../../lib/languages';
import {homeTestimonialsCopy} from '../../lib/home-testimonials-copy';

// The approved public UI now uses HomeTestimonials, not the former three-project gallery.
// The local replica may have two usable fictional examples; never publish catalogue drafts to pad it.
for(const lang of ['fr','en','ar'] as const)test('Témoignages : composant actuel, photos et clavier · '+lang,async({browser})=>{
 const {client,ok}=await import('../local.mjs');
 const t=homeTestimonialsCopy[lang];
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900}});
  try{
   const page=await context.newPage();await page.goto(paths[lang].home);
   const section=page.locator('#chez-nos-clients');
   const published=ok(await client().from('client_stories').select('id').eq('published',true));
   if(!published.length){await expect(section).toHaveCount(0);continue;}
   await expect(section).toBeVisible();
   const component=section.locator('.homeTestimonials');const nav=section.getByRole('group',{name:t.navigation});
   const status=nav.getByRole('status');const count=Number((await status.innerText()).split('/')[1]);expect(count).toBeGreaterThan(1);
   await expect(status).toHaveAttribute('dir','ltr');
   const first=await component.getAttribute('data-project-id');
   for(let index=0;index<count;index++){
    await expect(section.locator('blockquote')).not.toBeEmpty();
    const photo=section.locator('.homeTestimonialPhoto img');await photo.scrollIntoViewIfNeeded();await expect(photo).toHaveAttribute('alt',/.+/);
    await expect.poll(()=>photo.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true);
    const href=await section.locator('.editorialLink').getAttribute('href');expect(href).toMatch(new RegExp('^'+(lang==='fr'?'/tables-':lang==='en'?'/en/':'/ar/')));
    expect((await page.request.get(href!)).status()).toBe(200);
    const original=section.locator('details');if(await original.count()){await original.locator('summary').click();await expect(original.locator('p')).toBeVisible();}
    const before=await component.getAttribute('data-project-id');const next=nav.getByRole('button',{name:t.next,exact:true});await next.focus();await page.keyboard.press(lang==='ar'?'ArrowLeft':'ArrowRight');
    await expect(component).not.toHaveAttribute('data-project-id',before!);
   }
   await expect(component).toHaveAttribute('data-project-id',first!);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
  }finally{await context.close()}
 }
});
