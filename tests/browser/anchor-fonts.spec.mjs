import{test,expect}from'@playwright/test';
test('Ancre accès EN mobile · position conservée après le chargement tardif des polices',async({page})=>{
 await page.setViewportSize({width:390,height:900});let release;const fonts=new Promise(resolve=>{release=resolve});
 await page.route(/\/fonts\/champagne-(?:regular|bold)\.ttf$/,async route=>{await fonts;await route.continue()});
 try{
  await page.goto('/en/delivery/#access',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#access')).toBeAttached();release();await page.evaluate(()=>document.fonts.ready);
  await page.waitForLoadState('load');
  await page.evaluate(()=>new Promise(resolve=>{
   let previous=scrollY,stable=0;
   const settled=()=>{const current=scrollY;stable=Math.abs(current-previous)<0.5?stable+1:0;previous=current;if(stable>=5)resolve();else requestAnimationFrame(settled)};
   requestAnimationFrame(settled);
  }));
  await expect.poll(()=>page.locator('#access').evaluate(target=>target.getBoundingClientRect().top-document.querySelector('header.mast').getBoundingClientRect().height)).toBeGreaterThanOrEqual(16);
  await expect(page).toHaveURL(/\/en\/delivery\/#access$/);
 }finally{release()}
});
