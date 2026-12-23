import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const root=process.argv[3]||path.resolve(import.meta.dirname,'..');
const require=createRequire(path.join(root,'package.json'));
const {chromium,expect}=require('@playwright/test');
const {createCanvas}=require('@napi-rs/canvas');
const manifest=path.join(root,'data/practice-books.json');
const original=fs.readFileSync(manifest);
const books=JSON.parse(original.toString('utf8'));
const updated='/images/practice-books/json-path-verification.png';
const canvas=createCanvas(180,900),ctx=canvas.getContext('2d');
ctx.fillStyle='#34211b';ctx.fillRect(0,0,180,900);ctx.fillStyle='#dcd8cf';ctx.font='24px sans-serif';ctx.fillText('JSON',30,100);
const png=canvas.toBuffer('image/png');
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.route('**/images/practice-books/**',route=>route.fulfill(new URL(route.request().url()).pathname===updated?{status:200,contentType:'image/png',body:png}:{status:404,body:''}));
 await page.goto((process.argv[2]||'http://localhost:3000')+'/practice-areas',{waitUntil:'networkidle'});await page.locator('#practice-library').scrollIntoViewIfNeeded();await page.locator('canvas').waitFor();
 const requested=page.waitForRequest(request=>new URL(request.url()).pathname===updated,{timeout:30000});
 books[0].spineImage=updated;
 fs.writeFileSync(manifest,JSON.stringify(books,null,2)+'\n');
 await requested;
 await expect(page.locator('.bookshelf')).toHaveAttribute('data-book-count','4');
 console.log('PASS JSON-only image path change requested the new artwork URL; four books remain');
}finally{fs.writeFileSync(manifest,original);await browser.close();console.log('Restored original JSON exactly; no test artwork files created');}
