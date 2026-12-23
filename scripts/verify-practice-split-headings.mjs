import {chromium,expect} from '@playwright/test';import fs from 'node:fs';import books from '../data/practice-books.json' with {type:'json'};
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errors=[];const report=[];
try{for(const width of [1920,1440,1024,768,390,375,360]){
const p=await b.newPage({viewport:{width,height:width<768?844:1000},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000/?review=split-practice-single-line');await p.locator('.salus-intro').waitFor({state:'hidden'});
for(const [name,selector] of [['sectors','#sectors-heading'],['approach','.section-heading-approach'],['contact','.section-heading-contact']]){
const title=p.locator(selector);await title.scrollIntoViewIfNeeded();const metrics=await title.evaluate(n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return {x:r.x,right:r.right,height:r.height,font:parseFloat(c.fontSize),lineHeight:parseFloat(c.lineHeight),fontFamily:c.fontFamily,fontWeight:c.fontWeight,whiteSpace:c.whiteSpace,color:c.color,italic:getComputedStyle(n.querySelector('em')).fontStyle,br:n.querySelectorAll('br').length};});
expect(metrics.br).toBe(0);expect(metrics.whiteSpace).toBe('nowrap');expect(metrics.italic).toBe('italic');expect(metrics.height).toBeLessThan(metrics.font*1.3);expect(metrics.x).toBeGreaterThanOrEqual(20);expect(metrics.right).toBeLessThanOrEqual(width-20);expect(metrics.color).toBe('rgb(52, 33, 27)');
if([1440,390].includes(width)){await p.evaluate(selector=>{const n=document.querySelector(selector),section=n.closest('section');scrollTo({top:section.getBoundingClientRect().top+scrollY-document.querySelector('.site-header').offsetHeight,behavior:'instant'});},selector);await p.screenshot({path:`reference/one-line-${name}-${width}.png`});}
}
const library=p.locator('#practice-library'),intro=library.locator('.practice-library-intro'),dark=library.locator(':scope > .reading-room');await library.scrollIntoViewIfNeeded();await expect(library).toHaveClass(/revealed/);
const geometry=await library.evaluate(n=>{const a=n.querySelector('.practice-library-intro'),b=n.querySelector(':scope > .reading-room'),ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();return {introBottom:ar.bottom,darkTop:br.top,darkX:br.x,darkWidth:br.width,introColor:getComputedStyle(a).backgroundColor,darkColor:getComputedStyle(b).backgroundColor,text:getComputedStyle(a).color};});
expect(Math.abs(geometry.introBottom-geometry.darkTop)).toBeLessThan(1);expect(geometry.darkX).toBe(0);expect(geometry.darkWidth).toBe(width);expect(geometry.introColor).toBe('rgb(220, 216, 207)');expect(geometry.darkColor).toBe('rgb(52, 33, 27)');expect(geometry.text).toBe('rgb(52, 33, 27)');await expect(dark.getByText('Legal guidance',{exact:true})).toHaveCount(1);
await p.locator('.shelf-preparing').waitFor({state:'hidden',timeout:25000});const buttons=dark.locator('.spine-volume,.shelf-editions button');await expect(buttons).toHaveCount(11,{timeout:25000});
if([1440,390].includes(width)){
for(let i=0;i<books.length;i++){await buttons.nth(i).click();await expect(p.locator('dialog[open]')).toBeVisible({timeout:15000});await expect(p.locator('#reading-title')).toHaveText(books[i].title);await p.keyboard.press('Escape');await expect(library).toHaveAttribute('data-book-phase','idle',{timeout:15000});}
await p.evaluate(()=>{window.practiceCanvas=document.querySelector('#practice-library canvas');});await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await library.scrollIntoViewIfNeeded();expect(await p.evaluate(()=>window.practiceCanvas===document.querySelector('#practice-library canvas'))).toBe(true);
await p.evaluate(()=>scrollTo({top:document.querySelector('#practice-library').getBoundingClientRect().top+scrollY-document.querySelector('.site-header').offsetHeight,behavior:'instant'}));await p.screenshot({path:`reference/practice-split-${width}.png`});if(width===390)await library.screenshot({path:'reference/practice-split-390-full.png'});
}
expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);report.push({width,headings:'single line, original serif / italic / brown',practice:'ivory intro, edge-to-edge dark books, no gap',interactions:[1440,390].includes(width)?'all 11 passed; canvas stable on scroll':'11 links present'});console.log('PASS',width,JSON.stringify(report.at(-1)));await p.close();}
for(const width of [1440,768,360]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 for(const route of ['/about','/practice-areas','/sectors-and-industries']){
  await p.goto('http://localhost:3000'+route);
  for(const title of await p.locator('#sectors-heading,.section-heading-approach,.section-heading-contact').all()){
   const box=await title.boundingBox();const font=await title.evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
   expect(box.height).toBeLessThan(font*1.3);expect(box.right??box.x+box.width).toBeLessThanOrEqual(width-20);await expect(title.locator('br')).toHaveCount(0);
  }
  if(route==='/practice-areas'){await expect(p.locator('.practice-library-intro')).toHaveCSS('background-color','rgb(220, 216, 207)');await expect(p.locator('#practice-library > .reading-room')).toHaveCSS('background-color','rgb(52, 33, 27)');}
 }
 console.log('PASS related pages:',width,'single-line headings and shared split layout');await p.close();
}
expect(errors).toEqual([]);fs.writeFileSync('reference/split-practice-heading-report.json',JSON.stringify({report,errors},null,2));console.log('PASS no browser errors');}finally{await b.close();}
