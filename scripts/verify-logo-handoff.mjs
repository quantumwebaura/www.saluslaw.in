import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
async function run(width,resize=false){
 const context=await browser.newContext({viewport:{width,height:width<768?844:1000},isMobile:width<768,hasTouch:width<768});
 await context.addInitScript(()=>{
  window.handoffReview={samples:[],landed:null,ended:0};
  document.addEventListener('ended',e=>{if(e.target instanceof HTMLVideoElement)window.handoffReview.ended=performance.now();},true);
  const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
  const sample=()=>{
   const moving=document.querySelector('.salus-intro-brand'),dest=document.querySelector('[data-salus-brand]'),intro=document.querySelector('.salus-intro');
   if(moving&&dest&&intro){
    const a=getComputedStyle(moving),b=getComputedStyle(dest),phase=document.querySelector('.salus-experience').dataset.introState;
    window.handoffReview.samples.push({time:performance.now(),phase,rect:rect(moving),real:rect(dest),alpha:+a.opacity,visible:a.visibility==='visible',realVisible:b.visibility==='visible'&&+b.opacity>0.01,media:+getComputedStyle(document.querySelector('.salus-intro-media')).opacity,hero:+getComputedStyle(document.querySelector('[data-hero-reveal]')).opacity});
    if(intro.dataset.landed==='true'&&!window.handoffReview.landed)window.handoffReview.landed={moving:rect(moving),real:rect(dest)};
   }requestAnimationFrame(sample);
  };requestAnimationFrame(sample);
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3102',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.1);
 expect(await page.locator('video').evaluate(v=>v.playbackRate)).toBe(1);
 const stage=await page.locator('.salus-intro-stage').boundingBox();expect(stage.width).toBeLessThanOrEqual(width*.941);
 await page.screenshot({path:`reference/handoff-snakes-${width}.png`});
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','fading',{timeout:10000});
 await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.salus-intro-brand')).opacity)>.999);
 await page.screenshot({path:`reference/handoff-logo-${width}.png`});
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','moving',{timeout:2000});
 if(resize){await page.waitForTimeout(350);await page.setViewportSize({width:390,height:844});}
 await page.waitForTimeout(400);
 await page.screenshot({path:`reference/handoff-moving-${width}${resize?'-resize':''}.png`});
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','complete',{timeout:4000});
 await page.waitForFunction(()=>window.handoffReview.landed!==null);
 const review=await page.evaluate(()=>window.handoffReview);
 expect(review.landed).not.toBeNull();
 for(const key of ['x','y','width','height'])expect(Math.abs(review.landed.moving[key]-review.landed.real[key])).toBeLessThan(.6);
 expect(review.samples.some(s=>s.visible&&s.alpha>.02&&s.realVisible)).toBe(false);
 const hold=review.samples.filter(s=>s.phase==='fading'&&s.alpha>.999);
 expect(hold.at(-1).time-hold[0].time).toBeGreaterThan(220);
 const overlap=review.samples.filter(s=>s.phase==='moving'&&s.hero>.1&&s.alpha>.99);
 expect(overlap.length).toBeGreaterThan(2);
 expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
 await expect(page.locator('[data-salus-brand]')).toBeVisible();
 await expect(page.locator('.salus-hero-cta')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`reference/handoff-hero-${width}${resize?'-resize':''}.png`});
 await page.reload({waitUntil:'networkidle'});
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','navigation-bypass');
 console.log(`PASS ${width}px${resize?' resize to 390px':''}: original pacing, centered hold, overlapping hero, no duplicate logo, landing <0.6px, session bypass`);
 await context.close();
}
try{
 for(const pair of [[320,375],[390,430],[768,1440],[1920]])await Promise.all(pair.map(width=>run(width)));
 await run(1024,true);
 for(const mode of ['skip','reduced','error']){
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:mode==='reduced'?'reduce':'no-preference'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  if(mode==='error')await page.route('**/videos/*.mp4',r=>r.abort());
  await page.goto('http://localhost:3102');
  if(mode==='skip')await page.getByRole('button',{name:'Skip intro'}).click();
  await expect(page.locator('.salus-intro')).toBeHidden({timeout:4000});
  await expect(page.locator('[data-salus-brand]')).toBeVisible();
  expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
  console.log('PASS',mode,'immediate normal navbar and hero');await context.close();
 }
 expect(errors).toEqual([]);console.log('PASS no uncaught browser errors');
}finally{await browser.close();}
