import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const root=process.argv[3]||path.resolve(import.meta.dirname,'..'),require=createRequire(path.join(root,'package.json'));
const {chromium,expect}=require('@playwright/test');const {createCanvas,loadImage}=require('@napi-rs/canvas');
const books=JSON.parse(fs.readFileSync(path.join(root,'data/practice-books.json'),'utf8'));
expect(books).toHaveLength(4);expect(new Set(books.map(book=>book.id)).size).toBe(4);
const output=process.argv[4]||path.join(root,'reference');fs.mkdirSync(output,{recursive:true});
const base=process.argv[2]||'http://127.0.0.1:3100';
function fixture(index,cover){const canvas=createCanvas(cover?600:180,900),ctx=canvas.getContext('2d');ctx.fillStyle=index%2?'#34211b':'#dcd8cf';ctx.fillRect(0,0,canvas.width,900);ctx.fillStyle=index%2?'#dcd8cf':'#34211b';ctx.font='32px sans-serif';if(!cover){ctx.translate(90,50);ctx.rotate(Math.PI/2);}ctx.fillText(`${cover?'COVER':'SPINE'} ${index+1}`,cover?25:0,cover?90:0);return canvas.toBuffer('image/png');}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const width of [1440,390,768]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{window.__bookTimes=[];new MutationObserver(records=>{for(const record of records)if(record.target.id==='practice-library')window.__bookTimes.push([record.target.getAttribute('data-book-phase'),performance.now()]);}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-book-phase']});});
  await page.route('**/images/practice-books/**',route=>{
   const url=new URL(route.request().url()).pathname,index=books.findIndex(book=>book.spineImage===url||book.coverImage===url);if(index<0)return route.fulfill({status:404,body:''});
   const cover=books[index].coverImage===url;
   if(index===3&&cover)return route.fulfill({status:404,body:''});
   // Use the user's wide-background spine photo to reproduce the original tiny-image bug.
   const body=index===0?fs.readFileSync(path.join(root,'public/images/practice-books',cover?'bns-cover.jpeg':'bns-spine.png')):fixture(index,cover);
   return route.fulfill({status:200,contentType:index===0&&cover?'image/jpeg':'image/png',body});
  });
  await page.goto(base+'/practice-areas',{waitUntil:'networkidle'});await page.locator('#practice-library').scrollIntoViewIfNeeded();await page.locator('canvas').waitFor();await page.waitForTimeout(700);
  await expect(page.locator('[id^=practice-][aria-haspopup=dialog]')).toHaveCount(4);
  await expect(page.locator('#practice-library .library-artifacts')).toHaveCount(0);
  const layout=JSON.parse(await page.locator('.bookshelf').getAttribute('data-book-layout'));
  expect(layout).toHaveLength(4);
  expect(layout.some(book=>book.tilt<0)&&layout.some(book=>book.tilt>0)).toBe(true);
  for(const [i,book]of layout.entries()){
    expect(book.width).toBeLessThanOrEqual(.52);
    expect(Math.abs(book.restY-(book.bookHeight*Math.cos(book.tilt)+book.width*Math.abs(Math.sin(book.tilt)))/2)).toBeLessThan(.00001);
    if(i)expect(book.x-book.half).toBeGreaterThan(layout[i-1].x+layout[i-1].half);
  }
  expect(Math.abs(layout[0].x-layout[0].half+layout[3].x+layout[3].half)).toBeLessThan(.00001);
  await expect(page.locator('.spine-volume strong,.spine-edition,.spine-imprint,.fallback-book-cover b')).toHaveCount(0);
  await page.locator('#practice-library').screenshot({path:path.join(output,`hardcover-idle-${width}.png`)});
  if(width>1000){await expect(page.locator('.bookshelf')).toHaveAttribute('data-book-count','4');const png=await page.locator('canvas').screenshot();const image=await loadImage(png),canvas=createCanvas(image.width,image.height),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const data=ctx.getImageData(0,0,image.width,image.height).data;let orange=0;for(let i=0;i<data.length;i+=4)if(data[i]>160&&data[i+1]>55&&data[i+1]<180&&data[i+2]<65&&data[i]>data[i+1]*1.3)orange++;expect(orange).toBeGreaterThan(1500);console.log('PASS wide-background spine fills physical face:',orange,'artwork pixels');}
  for(const [index,book]of books.entries()){
   const button=page.locator(`#practice-${book.slug}`);await button.click();await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','preview');
   if(await page.locator('.dimensional-shelf').count()){const cover=await button.locator('.fallback-book-cover').boundingBox(),shelf=await page.locator('.dimensional-shelf').boundingBox();expect(cover.x).toBeGreaterThanOrEqual(shelf.x-1);expect(cover.x+cover.width).toBeLessThanOrEqual(shelf.x+shelf.width+1);expect(cover.y).toBeGreaterThanOrEqual(shelf.y-1);expect(cover.y+cover.height).toBeLessThanOrEqual(shelf.y+shelf.height+1);}
   if(index===0)await page.locator('#practice-library').screenshot({path:path.join(output,`hardcover-cover-${width}.png`)});
   await expect(page.locator('dialog[open]')).toBeVisible();await expect(page.locator('#reading-title')).toHaveText(book.title);
   const times=await page.evaluate(()=>{const last=phase=>window.__bookTimes.findLast(event=>event[0]===phase)?.[1];return {preview:last('opening')-last('preview'),hinge:last('details')-last('opening'),total:last('details')-last('presenting')};});
   expect(times.preview).toBeGreaterThan(650);expect(times.preview).toBeLessThan(1250);expect(times.hinge).toBeGreaterThan(280);expect(times.hinge).toBeLessThan(850);expect(times.total).toBeLessThan(3000);
   await page.getByRole('button',{name:/Back to Practice Areas/}).click();await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','idle');await expect(button).toBeFocused();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);console.log('PASS',width,book.slug,times);
  }
  expect(errors).toEqual([]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:1000},reducedMotion:'reduce'});await page.route('**/images/practice-books/**',route=>route.fulfill({status:404,body:''}));await page.goto(base+'/practice-areas',{waitUntil:'networkidle'});await page.locator('#practice-library').scrollIntoViewIfNeeded();await expect(page.locator('.spine-volume strong,.spine-edition,.spine-imprint,.fallback-book-cover b')).toHaveCount(0);await page.locator(`#practice-${books[0].slug}`).click();await expect(page.locator('dialog[open]')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase','idle');console.log('PASS plain missing-image fallback and reduced motion');
}finally{await browser.close();}
