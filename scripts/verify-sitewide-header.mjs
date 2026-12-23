import { chromium, expect } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
const routes=['/','/practice-areas','/sectors-and-industries','/about','/contact','/practice-areas/civil-criminal-litigation','/practice-areas/family-law','/practice-areas/company-law','/practice-areas/legal-advisory-consultancy'];
const errors=[];
const boundary=()=>{const main=document.querySelector('#main-content main');return main.querySelector('.salus-experience, .page-header')??main.querySelector(':scope > #sectors-and-industries > .form-note')??main.querySelector('h1');};
try {
for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[768,1024],[390,844],[360,800]]){
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(e.message));
for(const route of routes){
await page.goto('http://localhost:3000'+route);if(route==='/')await page.locator('.salus-intro').waitFor({state:'hidden'});
const header=page.locator('.site-header'),stack=header.locator('.header-stacked-logo'),row=header.locator('.header-horizontal-logo');
await expect(stack).toBeVisible();await expect(row).toBeHidden();await expect(header.locator('.header-caption')).toHaveCount(0);
const controls=header.locator(width<=760?'.menu-toggle':'.nav'),original=await controls.boundingBox(),h=(await header.boundingBox()).height;
const name=route==='/'?'home':route.replaceAll('/','-').slice(1);
if([1440,390].includes(width))await page.screenshot({path:`reference/site-header-${name}-${width}-top.png`});

await page.evaluate(`(()=>{const hero=(${boundary.toString()})();window.scrollTo({top:hero.getBoundingClientRect().bottom+scrollY+10,behavior:'instant'});})()`);
const heroBottom=await page.evaluate(`(()=>{const h=(${boundary.toString()})();return h.getBoundingClientRect().bottom;})()`);
if(heroBottom>0){
 await expect(stack).toBeVisible();await expect(row).toBeHidden();
 console.log(`PASS ${width}px ${route}: short-page hero remains visible at maximum scroll; stacked logo retained`);
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));continue;
}
await expect(header).toHaveAttribute('data-past-hero','true');await expect(stack).toBeHidden();await expect(row).toBeVisible();
const logo=await row.boundingBox();
await expect(row).toHaveAttribute('src','/brand/salus-horizontal-complete.png');
expect(await row.evaluate(n=>n.tagName)).toBe('IMG');await expect(header.locator('img')).toHaveCount(2);
await expect(header.locator('.header-emblem, .header-wordmark-image')).toHaveCount(0);
expect(Math.abs(logo.height-(width<=760||(width>=1024&&width<=1535)?44:54))).toBeLessThan(.1);
expect(Math.abs(logo.width/logo.height-1404/401)).toBeLessThan(.001);
expect(Math.abs(logo.y+logo.height/2-(await header.evaluate(n=>n.getBoundingClientRect().y+n.clientTop+n.clientHeight/2)))).toBeLessThan(.5);expect(logo.x+logo.width).toBeLessThan(original.x-8);
expect(await row.evaluate(n=>n.complete&&n.naturalWidth===1404&&n.naturalHeight===401)).toBe(true);
expect((await controls.boundingBox()).x).toBe(original.x);expect((await header.boundingBox()).height).toBe(h);
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
for(const img of await row.locator('img').all())expect(await img.evaluate(n=>n.complete&&n.naturalWidth>0)).toBe(true);
if([1440,390].includes(width))await page.screenshot({path:`reference/site-header-${name}-${width}-scrolled.png`});
if(width<=760){await controls.click();await expect(header.locator('.nav')).toBeVisible();await page.keyboard.press('Escape');await expect(controls).toBeFocused();}
await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await expect(stack).toBeVisible();await expect(row).toBeHidden();
}
console.log(`PASS ${width}x${height}: all ${routes.length} routes, top / scroll / return, original image sizing, stable navigation, no overflow`);
await page.close();
}
const page=await browser.newPage({reducedMotion:'reduce'});await page.goto('http://localhost:3000/about');await page.evaluate(()=>scrollTo({top:document.querySelector('.page-header').getBoundingClientRect().bottom+scrollY+10,behavior:'instant'}));await expect(page.locator('.header-horizontal-logo')).toBeVisible();
await page.locator('.site-header nav').getByRole('link',{name:'Contact Us',exact:true}).click();await expect(page).toHaveURL(/\/contact\/?$/);await expect(page.locator('.header-stacked-logo')).toBeVisible();console.log('PASS client-side navigation resets and observes the new page hero');expect(errors).toEqual([]);console.log('PASS no uncaught browser errors');
}finally{await browser.close();}
