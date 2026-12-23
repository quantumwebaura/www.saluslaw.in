import {chromium,webkit,expect} from '@playwright/test';
import fs from 'node:fs';
const base='http://localhost:3102';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
async function open(width, extra={}){
 const context=await browser.newContext({viewport:{width,height:width<768?844:1080},isMobile:width<768,hasTouch:width<768,...extra});
 await context.addInitScript(()=>{
  window.review={states:[],ended:[],plays:0};
  document.addEventListener('ended',e=>{if(e.target instanceof HTMLVideoElement)window.review.ended.push(performance.now());},true);
  document.addEventListener('playing',()=>window.review.plays++,true);
  new MutationObserver(()=>{
   const n=document.querySelector('.salus-experience');
   if(n && window.review.states.at(-1)?.state!==n.dataset.introState)window.review.states.push({state:n.dataset.introState,time:performance.now(),art:n.dataset.artReady});
  }).observe(document,{attributes:true,subtree:true,attributeFilter:['data-intro-state']});
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 return {context,page};
}
try{
 for(const pair of (process.argv.includes('--fallbacks')?[]:[[320,375],[390,430],[768,1024],[1440,1920]]))await Promise.all(pair.map(async width=>{
  const {context,page}=await open(width);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v && !v.paused && v.currentTime>.1;});
  const media=await page.locator('video').evaluate(v=>({muted:v.muted,inline:v.playsInline,loop:v.loop,rate:v.playbackRate,controls:v.controls,duration:v.duration,fit:getComputedStyle(v).objectFit,w:v.videoWidth,h:v.videoHeight}));
  expect(media).toMatchObject({muted:true,inline:true,loop:false,rate:1,controls:false,fit:'contain',w:1280,h:720});
  expect(media.duration).toBeCloseTo(6.083333,3);
  await expect(page.locator('.salus-intro')).toHaveCount(1);
  expect(await page.locator('.salus-experience').getAttribute('data-art-ready')).toBeNull();
  expect(await page.locator('[data-hero-reveal]').first().evaluate(n=>getComputedStyle(n).opacity)).toBe('0');
  expect(await page.locator('.salus-scroll-track i').evaluate(n=>getComputedStyle(n).animationPlayState)).toBe('paused');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`reference/video-intro-${width}.png`});
  await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','complete',{timeout:12000});
  const log=await page.evaluate(()=>window.review);
  expect(log.ended.length).toBe(1);
  const hero=log.states.find(s=>s.state==='hero-reveal');
  expect(hero.time-log.ended[0]).toBeGreaterThan(400);expect(hero.time-log.ended[0]).toBeLessThan(800);
  expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
  expect(await page.locator('.salus-hero-scene').evaluate(n=>n.inert)).toBe(false);
  await expect(page.locator('.salus-hero-cta')).toBeVisible();
  console.log(`PASS ${width}px autoplay, full aspect ratio, one playback, ${Math.round(hero.time-log.ended[0])}ms fade, hero starts afterward`);
  await context.close();
 }));
 for(const mode of ['reduced','error','autoplay','stalled','skip']){
  const {context,page}=await open(390,mode==='reduced'?{reducedMotion:'reduce'}:{});
  if(mode==='error')await page.route('**/videos/*.mp4',r=>r.abort());
  if(mode==='autoplay')await context.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('Blocked','NotAllowedError'));});
  if(mode==='stalled')await context.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>new Promise(()=>{});});
  await page.goto(base,{waitUntil:'domcontentloaded'});
  if(mode==='reduced'){await expect(page.locator('.salus-intro-static')).toBeVisible();expect(await page.locator('video').evaluate(v=>v.paused)).toBe(true);}
  if(mode==='stalled'){await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','playing');await page.evaluate(()=>window.dispatchEvent(new Event('salus:intro-timeout')));}
  if(mode==='skip')await page.getByRole('button',{name:'Skip intro'}).click();
  await expect.poll(()=>page.locator('.salus-experience').getAttribute('data-intro-state'),{timeout:6000}).toBe({reduced:'reduced-motion',error:'video-fallback',autoplay:'autoplay-fallback',stalled:'timeout-fallback',skip:'skipped'}[mode]);
  await expect(page.locator('.salus-intro')).toBeHidden();
  expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
  console.log('PASS',mode,'recovery');await context.close();
 }
 const {context,page}=await open(1440);
 await page.goto(base);await page.getByRole('button',{name:'Skip intro'}).click();
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','skipped');
 await page.reload({waitUntil:'domcontentloaded'});
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','playing');
 console.log('PASS refresh replays');await context.close();
 expect(errors).toEqual([]);console.log('PASS no uncaught browser errors');
 console.log('WebKit installed:',fs.existsSync(webkit.executablePath()));
}finally{await browser.close();}
