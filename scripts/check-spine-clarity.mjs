import { chromium } from '@playwright/test';
import fs from 'node:fs';
const phase = process.argv[2] || 'before';
fs.mkdirSync('reference/spine-clarity', {recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:true});
const report=[];
try {
for (const [width,height,dpr] of (phase === 'audit' ? [[1440,900,1]] : [[1440,900,1],[1440,900,2],[390,844,3]])) {
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion:'reduce'});
 await page.addInitScript(()=>{
   window.__spineUploads=[];
   window.__spineProcessing=[];
   const fetchSource=window.fetch;
   window.fetch=async function(...args){
     const response=await fetchSource.apply(this,args),blob=response.blob.bind(response);
     response.blob=async()=>{const result=await blob();result.__source=response.url;return result;};
     return response;
   };
   const bitmap=window.createImageBitmap;
   window.createImageBitmap=async function(...args){const result=await bitmap.apply(this,args);result.__source=args[0].__source;return result;};
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(...args){
     if(args[0] instanceof ImageBitmap && this.canvas.height>500) window.__spineProcessing.push({url:args[0].__source,original:[args[0].width,args[0].height],processed:[this.canvas.width,this.canvas.height],crop:args.slice(1,5)});
     return draw.apply(this,args);
   };
   const original=WebGL2RenderingContext.prototype.texImage2D;
   WebGL2RenderingContext.prototype.texImage2D=function(...args){
     const source=args.at(-1);
     if(source instanceof HTMLCanvasElement)window.__spineUploads.push([source.width,source.height]);
     return original.apply(this,args);
   };
 });
 await page.goto('http://localhost:3000/practice-areas');
 const shelf=page.locator('.bookshelf').first();
 await shelf.locator('canvas').waitFor({timeout:60000});
 await page.waitForFunction(()=>document.querySelector('.bookshelf')?.dataset.artworkReady==='true',null,{timeout:60000});
 await shelf.scrollIntoViewIfNeeded();
 await page.mouse.move(0,0);
 await page.waitForTimeout(5000);
 const details=await shelf.evaluate(n=>{
 const c=n.querySelector('canvas'),r=c.getBoundingClientRect();
 return {books:n.dataset.bookCount,layout:n.dataset.bookLayout,css:[r.width,r.height],buffer:[c.width,c.height],uploads:window.__spineUploads,processing:window.__spineProcessing};
 });
 await shelf.screenshot({path:`reference/spine-clarity/${phase}-${width}-dpr${dpr}.png`});
 report.push({width,height,dpr,...details});
 console.log(JSON.stringify({width,dpr,books:details.books,css:details.css,buffer:details.buffer,processing:details.processing}));
 await page.close();
}
fs.writeFileSync(`reference/spine-clarity/${phase}.json`,JSON.stringify(report,null,2));
} finally {await browser.close();}
