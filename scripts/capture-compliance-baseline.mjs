import {chromium} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
for(const route of ['about','contact','our-work']){
 await page.goto('http://127.0.0.1:3100/'+route);await page.evaluate(()=>document.querySelectorAll('.reveal').forEach(el=>el.classList.add('revealed')));
 await page.screenshot({path:`reference/compliance-before-${route}.png`,fullPage:true});
}
await browser.close();
