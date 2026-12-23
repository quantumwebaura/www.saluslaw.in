import { chromium } from '@playwright/test';
const browser = await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page = await browser.newPage();
page.on('pageerror', error => console.log('PAGE ERROR', error.message));
for (const width of [1440,768,390]) {
 await page.setViewportSize({width,height:1000});
 await page.goto('http://localhost:3000/our-work',{waitUntil:'networkidle'});
 await page.locator('.reading-room').scrollIntoViewIfNeeded();
 await page.waitForTimeout(2500);
 await page.locator('.reading-room').screenshot({path:`reference/connected-library-${width}.png`});
 console.log(width, await page.locator('canvas').count(), await page.locator('.spine-volume').count(), await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth));
 await page.locator('[id^="volume-"]').first().click();
 await page.locator('dialog[open]').waitFor();
 await page.getByRole('button',{name:'Back to Library'}).click();
 console.log('Reading and return passed');
}
await browser.close();
