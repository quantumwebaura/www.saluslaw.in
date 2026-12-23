import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
try {
for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[768,1024],[390,844],[360,800]]){
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://localhost:3000');await page.locator('.salus-intro').waitFor({state:'hidden'});
const h=page.locator('.site-header'),stack=h.locator('.header-stacked-logo'),row=h.locator('.header-horizontal-logo');
await expect(stack).toBeVisible();await expect(row).toBeHidden();await expect(h.locator('.header-caption')).toHaveCount(0);
const before=await h.boundingBox();const controls=h.locator(width<=760?'.menu-toggle':'.nav');const controlBefore=await controls.boundingBox();
await page.screenshot({path:`reference/header-images-${width}-top.png`});
await page.evaluate(()=>{const hero=document.querySelector('.salus-experience');scrollTo({top:hero.getBoundingClientRect().bottom+scrollY+10,behavior:'instant'});});
await expect(h).toHaveAttribute('data-past-hero','true');await expect(stack).toBeHidden();await expect(row).toBeVisible();
const logo=await row.boundingBox();
expect(await row.evaluate(n=>n.tagName)).toBe('IMG');await expect(h.locator('img')).toHaveCount(2);
expect(Math.abs(logo.height-(width<=760||(width>=1024&&width<=1535)?44:54))).toBeLessThan(.1);
expect(Math.abs(logo.width/logo.height-1404/401)).toBeLessThan(.001);
expect(Math.abs(logo.y+logo.height/2-(await h.evaluate(n=>n.getBoundingClientRect().y+n.clientTop+n.clientHeight/2)))).toBeLessThan(.5);
expect(logo.x+logo.width).toBeLessThan(controlBefore.x-8);
expect(await row.evaluate(n=>n.complete&&n.naturalWidth===1404)).toBe(true);
expect((await h.boundingBox()).height).toBe(before.height);expect((await controls.boundingBox()).x).toBe(controlBefore.x);
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
for(const img of await row.locator('img').all())expect(await img.evaluate(n=>n.complete&&n.naturalWidth>0)).toBe(true);
await page.screenshot({path:`reference/header-images-${width}-scrolled.png`});
if(width<=760){await controls.click();await expect(h.locator('.nav')).toBeVisible();await page.keyboard.press('Escape');await expect(controls).toBeFocused();}
await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await expect(stack).toBeVisible();await expect(row).toBeHidden();
console.log(`PASS ${width}x${height}: images, both scroll states, alignment, stable controls, no overflow`);await page.close();
}
const page=await browser.newPage();await page.goto('http://localhost:3000');await page.getByRole('button',{name:'Skip intro'}).click();await page.locator('.salus-intro').waitFor({state:'hidden'});
await page.evaluate(()=>{window.logoSamples=[];window.logoLoop=setInterval(()=>{const a=getComputedStyle(document.querySelector('.header-stacked-logo')),b=getComputedStyle(document.querySelector('.header-horizontal-logo'));window.logoSamples.push([a.visibility==='visible'?+a.opacity:0,b.visibility==='visible'?+b.opacity:0]);},10);const hero=document.querySelector('.salus-experience');scrollTo({top:hero.getBoundingClientRect().bottom+scrollY+10,behavior:'instant'});});
await page.waitForTimeout(500);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(500);
const samples=await page.evaluate(()=>{clearInterval(window.logoLoop);return window.logoSamples});expect(samples.some(([a,b])=>a>.01&&b>.01)).toBe(false);expect(samples.some(([a,b])=>a>0&&a<1||b>0&&b<1)).toBe(true);
expect(errors).toEqual([]);console.log('PASS normal-motion fade, no simultaneously visible logos, intro skip, no browser errors');
}finally{await browser.close();}

