import { chromium, expect } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const errors=[];
 for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:950}});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text());});
  await page.addInitScript(()=>{
   window.introReview={states:[],samples:[]};
   new MutationObserver(()=>{
    const node=document.querySelector('.salus-experience');
    if(node && window.introReview.states.at(-1)?.state!==node.dataset.introState)window.introReview.states.push({state:node.dataset.introState,time:performance.now()});
   }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-intro-state']});
   const sample=()=>{
    const logo=document.querySelector('.salus-intro-logo');
    if(logo && document.querySelector('.salus-experience')?.dataset.introState==='playing'){
     const box=logo.getBoundingClientRect();const css=getComputedStyle(logo);
     window.introReview.samples.push({time:performance.now(),x:box.x,y:box.y,width:box.width,opacity:Number(css.opacity),clip:css.clipPath});
    }requestAnimationFrame(sample);
   };requestAnimationFrame(sample);
  });
  await page.goto('http://localhost:3000',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','playing');
  await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','complete',{timeout:7000});
  const review=await page.evaluate(()=>window.introReview);
  const elapsed=review.states.find(s=>s.state==='complete').time-review.samples.find(s=>s.clip!=='none').time;
  expect(elapsed).toBeGreaterThan(3700);expect(elapsed).toBeLessThan(4700);
  const held=review.samples.filter(s=>s.opacity>.99 && /inset\(0(?:px|%)?\)/.test(s.clip));
  expect(held.length).toBeGreaterThan(4);
  const stationary=held.filter(s=>Math.abs(s.x-held[0].x)<0.1 && Math.abs(s.y-held[0].y)<0.1 && Math.abs(s.width-held[0].width)<0.1);
  expect(stationary.at(-1).time-stationary[0].time).toBeGreaterThan(220);
  expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
  await expect(page.locator('.salus-hero-cta')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`reference/smooth-intro-hero-${width}.png`});
  await page.reload({waitUntil:'networkidle'});
  await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','session-bypass');
  console.log(`PASS ${width}px: ${Math.round(elapsed)}ms, complete logo hold, clean hero handoff and repeat visit`);
  await context.close();
 }
 expect(errors).toEqual([]);console.log('PASS no browser errors or warnings');
}finally{await browser.close();}
