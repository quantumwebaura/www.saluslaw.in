import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[];
try{
for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[768,1024],[390,844],[360,800]]){
const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');await p.locator('.salus-intro').waitFor({state:'hidden'});
const hero=p.locator('.salus-hero-carousel');await expect(hero).toHaveAttribute('data-slide','1');const baseline=await hero.boundingBox();
await p.screenshot({path:`reference/carousel-${width}-1.png`});
await p.getByRole('button',{name:'Show slide 2: Our team'}).click();await expect(hero).toHaveAttribute('data-slide','2');await expect(p.getByRole('link',{name:'Meet Our Team'})).toHaveAttribute('href','/about');
await expect(p.getByRole('link',{name:'Explore our practice areas',exact:true})).toBeHidden();expect((await hero.boundingBox()).height).toBe(baseline.height);
expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
for(const img of await hero.locator('img').all())expect(await img.evaluate(n=>n.complete&&n.naturalWidth>0)).toBe(true);
const imageBox=await hero.locator('.salus-carousel-image.is-active').boundingBox();
if(width<=760){const titleBox=await hero.locator('.salus-carousel-copy').boundingBox();expect(imageBox.y+imageBox.height).toBeLessThan(titleBox.y);}
const art=await hero.locator('.salus-sculpture-depth').boundingBox();expect(art.x).toBeGreaterThanOrEqual(0);expect(art.x+art.width).toBeLessThanOrEqual(width);expect(art.y+art.height).toBeLessThan(baseline.y+baseline.height);
await p.evaluate(()=>scrollTo({top:0,behavior:"instant"}));await p.screenshot({path:`reference/carousel-${width}-2.png`});
await p.keyboard.press('ArrowLeft');await expect(hero).toHaveAttribute('data-slide','1');
console.log(`PASS ${width}x${height}: both slides, stable height, images loaded, keyboard, CTA, no overflow`);await p.close();}
const p=await browser.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');await p.getByRole('button',{name:'Skip intro'}).click();await p.locator('.salus-intro').waitFor({state:'hidden'});await p.mouse.move(0,0);
const hero=p.locator('.salus-hero-carousel');await expect(hero).toHaveAttribute('data-playing','true');await expect(hero).toHaveAttribute('data-slide','2',{timeout:6500});await expect(hero).toHaveAttribute('data-slide','1',{timeout:6500});console.log('PASS five-second autoplay and looping after intro');
await p.getByRole('button',{name:'Pause slideshow'}).click();await p.mouse.move(0,0);await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(5300);await expect(hero).toHaveAttribute('data-slide','1');
await p.emulateMedia({reducedMotion:'reduce'});await p.getByRole('button',{name:'Play slideshow'}).click();await p.evaluate(()=>document.activeElement.blur());await expect(hero).toHaveAttribute('data-playing','false');console.log('PASS pause control and reduced-motion autoplay disabled');
expect(errors).toEqual([]);console.log('PASS no uncaught browser errors');
}finally{await browser.close();}
