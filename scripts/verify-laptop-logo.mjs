import {chromium,expect} from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
try{const p=await b.newPage({reducedMotion:'reduce'});await p.goto('http://localhost:3000/about');
for(const width of [390,768,1023,1024,1366,1440,1535,1536,1920]){
await p.setViewportSize({width,height:900});await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));const header=p.locator('.site-header'),stack=header.locator('.header-stacked-logo'),logo=header.locator('.header-horizontal-logo');await expect(stack).toBeVisible();
const control=header.locator(width<=760?'.menu-toggle':'.nav'),before=await control.boundingBox(),h=await header.boundingBox(),stackBox=await stack.boundingBox();
await p.evaluate(()=>scrollTo({top:document.querySelector('.page-header').getBoundingClientRect().bottom+scrollY+10,behavior:'instant'}));await expect(logo).toBeVisible();await expect(stack).toBeHidden();
const r=await logo.boundingBox(),expected=width<=760||width>=1024&&width<=1535?44:54;
expect(r.height).toBe(expected);expect(Math.abs(r.width/r.height-1404/401)).toBeLessThan(.001);expect(r.x).toBe(stackBox.x);expect((await header.boundingBox()).height).toBe(h.height);expect((await control.boundingBox()).x).toBe(before.x);
expect(Math.abs(r.y+r.height/2-(await header.evaluate(n=>n.clientHeight/2)))).toBeLessThan(.5);
expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
if([1440,1536].includes(width))await p.screenshot({path:`reference/laptop-logo-${width}.png`});console.log(`PASS ${width}px: ${r.height}px logo, correct aspect ratio, centered, fixed left / header / navigation`);
}
}finally{await b.close();}
