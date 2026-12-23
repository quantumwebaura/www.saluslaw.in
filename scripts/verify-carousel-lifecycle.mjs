import {chromium,expect} from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await b.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:3000');
await expect(p.locator('.salus-experience')).toHaveAttribute('data-intro-state','playing');await expect(p.locator('.salus-hero-carousel')).toHaveAttribute('data-playing','false');
await expect(p.locator('.salus-experience')).toHaveAttribute('data-intro-state','complete',{timeout:18000});await expect(p.locator('.salus-hero-carousel')).toHaveAttribute('data-playing','true');
console.log('PASS original full video intro completes before autoplay begins');
const backgrounds=()=>p.evaluate(()=>['.salus-hero-grid','.salus-hero-light','.salus-hero-vignette'].map(s=>{const n=document.querySelector(s);return [n.innerHTML,getComputedStyle(n).background]}));const first=await backgrounds();
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect(p.locator('.salus-hero-carousel')).toHaveAttribute('data-playing','false');await p.waitForTimeout(5300);await expect(p.locator('.salus-hero-carousel')).toHaveAttribute('data-slide','1');
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await expect(p.locator('.salus-hero-carousel')).toHaveAttribute('data-playing','true');
await p.getByRole('button',{name:'Show slide 2: Our team'}).click();expect(await backgrounds()).toEqual(first);console.log('PASS tab visibility pauses autoplay; background layers identical across slides');
await p.evaluate(()=>scrollTo({top:document.querySelector('.salus-experience').getBoundingClientRect().bottom+scrollY+10,behavior:'instant'}));await expect(p.locator('.site-header')).toHaveAttribute('data-past-hero','true');await expect(p.locator('.header-horizontal-logo')).toBeVisible();await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await expect(p.locator('.header-stacked-logo')).toBeVisible();
expect(errors).toEqual([]);console.log('PASS existing header scroll transition preserved; no browser errors');
await p.mouse.move(0,0);await p.evaluate(()=>document.activeElement?.blur());await expect(p.locator('.salus-hero-carousel')).toHaveAttribute('data-playing','true');
const progress=()=>p.locator('.salus-carousel-selectors button[aria-pressed=true] .salus-carousel-progress').evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).a);
await p.waitForTimeout(300);const a=await progress();await p.waitForTimeout(600);const z=await progress();expect(z).toBeGreaterThan(a+.05);expect(z).toBeLessThan(1);console.log('PASS subtle animated progress advances with the five-second timer');

}finally{await b.close();}

