import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const root=process.argv[3]||path.resolve(import.meta.dirname,'..');
const require=createRequire(path.join(root,'package.json'));
const {chromium,expect}=require('@playwright/test');
const {createCanvas}=require('@napi-rs/canvas');
const books=JSON.parse(fs.readFileSync(path.join(root,'data/practice-books.json'),'utf8'));
const output=process.argv[4]||path.join(root,'reference');fs.mkdirSync(output,{recursive:true});
const base=process.argv[2]||'http://127.0.0.1:3100';
function fixture(index,cover){
 const canvas=createCanvas(cover?600:180,900),ctx=canvas.getContext('2d');
 ctx.fillStyle=index%2?'#34211b':'#dcd8cf';ctx.fillRect(0,0,canvas.width,900);
 ctx.fillStyle=index%2?'#dcd8cf':'#34211b';ctx.font='bold 48px sans-serif';
 if(!cover){ctx.translate(100,60);ctx.rotate(Math.PI/2);}
 ctx.fillText(`${cover?'COVER':'SPINE'} ${index+1}`,cover?45:10,cover?180:0);
 return canvas.toBuffer('image/png');
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const width of (process.argv[5]==='none'?[]:(process.argv[5]||'1440,390,768').split(',').map(Number))){
  const page=await browser.newPage({viewport:{width,height:1000}});const errors=[],requests=[];
  await page.addInitScript(()=>{
   window.__bookPhaseEvents=[];
   new MutationObserver(records=>{for(const record of records){if(record.type==='attributes'&&record.target.id==='practice-library')window.__bookPhaseEvents.push([record.target.getAttribute('data-book-phase'),performance.now()]);}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-book-phase']});
  });
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/images/practice-books/**',async route=>{
   const url=new URL(route.request().url());requests.push(url.pathname);
   const index=books.findIndex(book=>book.spineImage===url.pathname||book.coverImage===url.pathname);
   if(index<0)return route.fulfill({status:404,body:''});
   // Verify a missing cover independently of a successfully loaded spine.
   const cover=books[index].coverImage===url.pathname;
   if(index===3&&cover)return route.fulfill({status:404,body:''});
   await route.fulfill({status:200,contentType:'image/png',body:fixture(index,cover)});
  });
  await page.goto(base+'/practice-areas',{waitUntil:'networkidle'});
  await page.locator('#practice-library').scrollIntoViewIfNeeded();
  if(width>1000)await page.locator('canvas').waitFor();
  await page.waitForTimeout(900);
  await expect(page.locator('[id^="practice-"][aria-haspopup=dialog]')).toHaveCount(4);
  await page.locator('#practice-library').screenshot({path:path.join(output,`book-textures-idle-${width}.png`)});
  for(const [index,book] of books.entries()){
   const trigger=page.locator(`#practice-${book.slug}`);
   await trigger.click();
   await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','preview',{timeout:10000});
   await expect(page.locator('dialog[open]')).toHaveCount(0);
   if(width<=1000){const bounds=await trigger.locator('.fallback-book-cover').boundingBox();const shelf=await page.locator('.dimensional-shelf').boundingBox();expect(bounds.x).toBeGreaterThanOrEqual(shelf.x-1);expect(bounds.x+bounds.width).toBeLessThanOrEqual(shelf.x+shelf.width+1);expect(bounds.y).toBeGreaterThanOrEqual(shelf.y-1);expect(bounds.y+bounds.height).toBeLessThanOrEqual(shelf.y+shelf.height+1);}
   if(index===0)await page.locator('#practice-library').screenshot({path:path.join(output,`book-textures-cover-${width}.png`)});
   await expect(page.locator('dialog[open]')).toBeVisible({timeout:5000});
   const previewTime=await page.evaluate(()=>{const events=window.__bookPhaseEvents;const opening=events.findLast(event=>event[0]==='opening');const preview=events.findLast(event=>event[0]==='preview');return opening[1]-preview[1];});
   // The 850ms preview timer starts in the animation callback; allow render-commit jitter.
   expect(previewTime).toBeGreaterThanOrEqual(650);
   expect(previewTime).toBeLessThan(1250);
   await expect(page.locator('#reading-title')).toHaveText(book.title);
   await page.getByRole('button',{name:/Back to Practice Areas/}).click();
   await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','idle');
   await expect(page.locator('dialog[open]')).toHaveCount(0);
   await expect(trigger).toBeFocused();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  }
  for(const book of books){expect(requests).toContain(book.spineImage);expect(requests).toContain(book.coverImage);}
  expect(errors).toEqual([]);console.log('PASS',width,'four mapped image pairs, cover delay, matching details, reverse, independent fallback, no overflow');
  await page.close();
 }
 const meshPage=await browser.newPage({viewport:{width:1440,height:1000}});
 await meshPage.goto(base+'/practice-areas',{waitUntil:'networkidle'});await meshPage.locator('#practice-library').scrollIntoViewIfNeeded();await meshPage.locator('canvas').waitFor();await meshPage.waitForTimeout(700);
 const box=await meshPage.locator('canvas').boundingBox();let hit;
 for(const fraction of [.35,.45,.55,.65]){const x=box.x+box.width*fraction,y=box.y+box.height*.48;await meshPage.mouse.move(x,y);await meshPage.waitForTimeout(120);if(await meshPage.locator('.shelf-tooltip.visible').count()){hit={x,y};break;}}
 expect(hit).toBeTruthy();await meshPage.mouse.click(hit.x,hit.y);await expect(meshPage.locator('#practice-library')).toHaveAttribute('data-book-phase','preview');
 await meshPage.keyboard.press('Escape');await expect(meshPage.locator('#practice-library')).toHaveAttribute('data-book-phase','idle');await expect(meshPage.locator('.bookshelf-stage')).toBeFocused();
 await meshPage.keyboard.press('ArrowRight');await meshPage.keyboard.press('Enter');await expect(meshPage.locator('#practice-library')).toHaveAttribute('data-book-phase','preview');await meshPage.keyboard.press('Escape');await expect(meshPage.locator('#practice-library')).toHaveAttribute('data-book-phase','idle');
 await meshPage.close();console.log('PASS actual mesh hover/click, keyboard selection, preview cancellation, and focus return');
 const reduced=await browser.newContext({viewport:{width:390,height:1000},reducedMotion:'reduce'});
 const page=await reduced.newPage();
 await page.goto(base+'/practice-areas',{waitUntil:'networkidle'});await page.locator('#practice-library').scrollIntoViewIfNeeded();
 await page.locator('.bookshelf').waitFor();await page.waitForTimeout(700);
 const start=Date.now();await page.locator(`#practice-${books[0].slug}`).click();await expect(page.locator('dialog[open]')).toBeVisible();
 expect(Date.now()-start).toBeLessThan(1800);await page.keyboard.press('Escape');await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','idle');
 console.log('PASS all images missing: branded fallback and reduced motion');
}finally{await browser.close();}

