import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
 for(const width of [1440,1024,768,390,360]) {
  await page.setViewportSize({width,height:1000});
  await page.goto((process.argv[2]||'http://localhost:3000')+'/our-work',{waitUntil:'networkidle'});
  await page.locator('.reading-room').scrollIntoViewIfNeeded();
  if(width>1000)await page.locator('canvas').waitFor();
  await page.waitForTimeout(1000);
  const geometry=await page.evaluate(()=>{
   const scene=document.querySelector('.reading-room-display');
   const stage=document.querySelector('.library-shelf-stage').getBoundingClientRect();
   const stone=document.querySelector('.artifact-plinth').getBoundingClientRect();
   const shelf=document.querySelector('.dimensional-plinth');
   const baseline=shelf?shelf.getBoundingClientRect().bottom:stage.top+parseFloat(getComputedStyle(scene).getPropertyValue('--library-support-y'));
   const ids=document.querySelector('.bookshelf')?.dataset.bookIds?.split(',')||[...document.querySelectorAll('.spine-volume')].map(book=>book.id.replace('volume-',''));
   const gavelStyle=getComputedStyle(scene,'::after');
   const gavelBaseline=shelf?stage.top+parseFloat(gavelStyle.marginTop)+parseFloat(gavelStyle.height):baseline;
   return {baseline,pedestal:stone.bottom+8,gavelBaseline,ids,overflow:document.documentElement.scrollWidth>innerWidth};
  });
  expect(Math.abs(geometry.baseline-geometry.pedestal)).toBeLessThan(1);
  expect(Math.abs(geometry.baseline-geometry.gavelBaseline)).toBeLessThan(1);
  expect(geometry.ids).toHaveLength(6);expect(new Set(geometry.ids).size).toBe(6);
  expect(geometry.ids.filter(id=>id==='legal-consultancy')).toHaveLength(1);
  expect(geometry.overflow).toBe(false);
  await page.locator('.reading-room').screenshot({path:`reference/aligned-library-${width}.png`});
  await page.locator('#volume-legal-consultancy').focus();await page.keyboard.press('Enter');await expect(page.locator('#reading-title')).toHaveText('Legal Consultancy');await page.getByRole('button',{name:/Back to Library/}).click();await expect(page.locator('#volume-legal-consultancy')).toBeFocused();
  console.log('PASS',width,JSON.stringify(geometry));
 }
 expect(errors).toEqual([]);
}finally{await browser.close();}
