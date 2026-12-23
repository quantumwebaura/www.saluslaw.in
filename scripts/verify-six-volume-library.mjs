import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage();
const errors=[]; page.on('pageerror',error=>errors.push(error.message));
const base=process.env.LIBRARY_URL || process.argv[2] || 'http://localhost:3000';
for(const width of [1440,1024,768,390,360]) {
 await page.setViewportSize({width,height:1000});
 await page.goto(base+'/our-work',{waitUntil:'networkidle'});
 await page.locator('.reading-room').scrollIntoViewIfNeeded();
 if(width>1000) await page.locator('canvas').waitFor();
 else await expect(page.locator('.spine-volume')).toHaveCount(6);
 await page.waitForTimeout(900);
 await expect(page.locator('[id^="volume-"]')).toHaveCount(6);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 await page.locator('.reading-room').screenshot({path:`reference/realistic-library-${width}.png`});
 for(let i=0;i<6;i++) {
  const trigger=page.locator('[id^="volume-"]').nth(i);
  await trigger.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect(page.locator('#reading-title')).toHaveText(await trigger.innerText().then(text=>width>1000?text.replace(/^\d+\s*/, '').replace(/\s*↗$/,'').trim():text.replace(/^\d+\s*/,'').replace(/\s*SALUS LAW$/,'').trim()));
  await page.getByRole('button',{name:/Back to Library/}).click();
  await expect(trigger).toBeFocused();
  if(width>1000) await page.waitForTimeout(650);
 }
 console.log('PASS',width,'six volumes, reading, return, focus, no overflow');
}
await page.setViewportSize({width:1440,height:1000});
await page.goto(base+'/our-work',{waitUntil:'networkidle'});await page.locator('canvas').waitFor();await page.waitForTimeout(900);
const canvas=await page.locator('canvas').boundingBox();let hit;
for(const portion of [.3,.4,.5,.6,.7]){const x=canvas.x+canvas.width*portion,y=canvas.y+canvas.height*.45;await page.mouse.move(x,y);await page.waitForTimeout(120);if(await page.locator('.shelf-tooltip.visible').count()){hit={x,y};break;}}
expect(hit).toBeTruthy();await page.mouse.click(hit.x,hit.y);await expect(page.locator('dialog[open]')).toBeVisible();await page.keyboard.press('Escape');
console.log('PASS actual mesh hover and selection');
await page.locator('.bookshelf-stage').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');await expect(page.locator('dialog[open]')).toBeVisible();await page.keyboard.press('Escape');
console.log('PASS WebGL keyboard navigation');
await page.locator('#volume-legal-consultancy').click();await page.getByRole('link',{name:/Open standalone/}).click();await expect(page.locator('h1')).toHaveText('Legal Consultancy');await page.locator('.detail-back').click();await expect(page.locator('#volume-legal-consultancy')).toBeInViewport();
console.log('PASS sixth standalone page and library return');
const fallback=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
await fallback.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return String(type).startsWith('webgl')?null:original.call(this,type,...args);};});
const noGL=await fallback.newPage();await noGL.goto(base+'/our-work',{waitUntil:'networkidle'});await expect(noGL.locator('.spine-volume')).toHaveCount(6);await noGL.locator('#volume-legal-consultancy').click();await expect(noGL.locator('#reading-title')).toHaveText('Legal Consultancy');await noGL.keyboard.press('Escape');await expect(noGL.locator('#volume-legal-consultancy')).toBeFocused();
console.log('PASS no-WebGL and reduced motion');
await page.goto(base+'/',{waitUntil:'networkidle'});await page.locator('.reading-room').scrollIntoViewIfNeeded();await page.locator('canvas').waitFor();await expect(page.locator('.expertise-entry')).toHaveCount(6);await expect(page.locator('[id^="volume-"]')).toHaveCount(6);await expect(page.locator('.preview-topline')).toContainText('01 / 06');
expect(errors).toEqual([]);console.log('PASS homepage six-item consistency and no browser errors');
} finally { await browser.close(); }
