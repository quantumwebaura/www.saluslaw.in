import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});const errors=[];
try{for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[768,1024],[390,844],[360,800]]){
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:3000');await page.locator('.salus-intro').waitFor({state:'hidden'});
const hero=page.locator('.salus-hero-carousel'),header=page.locator('.site-header');const headerBox=await header.boundingBox();const first=await hero.boundingBox();
expect(Math.abs(first.y-headerBox.height)).toBeLessThan(1);if(width>1100){expect(first.height/height).toBeLessThanOrEqual(.76);expect(first.height/height).toBeGreaterThan(.69);expect(first.y+first.height).toBeLessThan(height-70);}else if(width>760){expect(first.height/height).toBeLessThan(.71);expect(first.height/height).toBeGreaterThan(.59);}
for(const slide of [1,2]){
await page.getByRole('button',{name:slide===1?'Show slide 1: Protection':'Show slide 2: Our team'}).click();await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));const current=await hero.boundingBox();expect(current.height).toBe(first.height);
const art=await hero.locator('.salus-sculpture-depth').boundingBox(),title=await hero.locator('.salus-carousel-copy').boundingBox(),footer=await hero.locator('.salus-hero-footer').boundingBox();
const kicker=await hero.locator('.salus-hero-kicker').boundingBox();expect(Math.abs(title.x-kicker.x)).toBeLessThan(1);expect(title.y).toBeGreaterThanOrEqual(kicker.y+kicker.height);
const summary=await hero.locator('.salus-hero-bottom-content.is-active .salus-hero-summary').boundingBox();
expect(title.y+title.height).toBeLessThanOrEqual(summary.y);

for(const line of await hero.locator('.salus-carousel-panel.is-active .salus-hero-line > span').all()){const r=await line.boundingBox();expect(r.x+r.width).toBeLessThanOrEqual(title.x+title.width+1);}
expect(art.y).toBeGreaterThanOrEqual(first.y);expect(art.y+art.height).toBeLessThanOrEqual(first.y+first.height);expect(footer.y+footer.height).toBeLessThanOrEqual(first.y+first.height);
if(width<=760)expect(art.y+art.height).toBeLessThanOrEqual(title.y);
const cta=await page.getByRole('link',{name:slide===1?'Explore our practice areas':'Meet Our Team',exact:true}).boundingBox();expect(cta.y+cta.height).toBeLessThan(footer.y);
const img=hero.locator('.salus-carousel-image.is-active img');const box=await img.boundingBox();
const natural=await img.evaluate(n=>({width:n.naturalWidth,height:n.naturalHeight,fit:getComputedStyle(n).objectFit}));
let visible=box;if(natural.fit==='contain'){const scale=Math.min(box.width/natural.width,box.height/natural.height);visible={x:box.x+(box.width-natural.width*scale)/2,y:box.y+(box.height-natural.height*scale)/2,width:natural.width*scale,height:natural.height*scale};}
expect(visible.x>=cta.x+cta.width || visible.x+visible.width<=cta.x || visible.y>=cta.y+cta.height || visible.y+visible.height<=cta.y).toBe(true);
for(const line of await hero.locator('.salus-carousel-headline-panel.is-active .salus-hero-line > span').all()){const r=await line.boundingBox();expect(r.x+r.width<=visible.x+1 || r.y>=visible.y+visible.height || r.y+r.height<=visible.y).toBe(true);}
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
await page.screenshot({path:`reference/banner-${width}-${slide}.png`,fullPage:false});if(width<=760)await hero.screenshot({path:`reference/banner-${width}-${slide}-hero.png`});}
console.log(`PASS ${width}x${height}: banner ${first.height.toFixed(1)}px, header ${headerBox.height}px, both slides fit, equal dimensions, no overflow`);await page.close();}
expect(errors).toEqual([]);console.log('PASS no uncaught browser errors');}finally{await browser.close();}
