import {chromium,webkit,devices,expect} from '@playwright/test';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();
 await page.route('**/videos/salus-logo-reveal.mp4',r=>r.fulfill({path:'public/videos/salus-logo-reveal.mp4',contentType:'video/mp4'}));
 await page.goto('http://localhost:3000');
 await page.getByRole('button',{name:'Skip intro'}).click();
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','skipped');
 const token=await page.evaluate(()=>window.navigationToken=Math.random());
 await page.locator('.site-header .nav a[href="/practice-areas"]').click();
 await expect(page).toHaveURL(/practice-areas/);await expect(page.locator('.salus-intro')).toHaveCount(0);
 await page.locator('.site-header .brand').first().click();
 await expect(page).toHaveURL('http://localhost:3000/');
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','navigation-bypass');
 expect(await page.evaluate(()=>window.navigationToken)).toBe(token);
 for(const route of ['/about','/contact','/our-work']){await page.goto('http://localhost:3000'+route);await expect(page.locator('.salus-intro')).toHaveCount(0);}
 console.log('PASS ordinary client navigation does not replay; other pages have no loader');
}finally{await browser.close();}
if(!fs.existsSync(webkit.executablePath())){console.log('SKIP WebKit: browser executable unavailable; physical Safari testing still required.');process.exit(0);}
const safari=await webkit.launch({headless:true});
try{
 const context=await safari.newContext({...devices['iPhone 13']});const page=await context.newPage();
 await page.goto('http://localhost:3102');
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&v.currentTime>.1;});
 expect(await page.locator('video').evaluate(v=>v.playsInline&&v.muted&&!v.controls&&!v.loop)).toBe(true);
 await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state','complete',{timeout:12000});
 expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
 await page.screenshot({path:'reference/video-intro-webkit-hero.png'});
 console.log('PASS WebKit iPhone viewport: muted inline autoplay, playback completion, fade, and hero release');
}finally{await safari.close();}
