import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const sectors=JSON.parse(fs.readFileSync('data/sectors.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try {
 const page=await browser.newPage({reducedMotion:'reduce'});page.on('pageerror',error=>errors.push(error.message));
 const base='http://127.0.0.1:3100';
 for(const width of [1440,1280,768,390]){
  await page.setViewportSize({width,height:1000});await page.goto(base+'/sectors-and-industries');
  const grid=page.locator('div[aria-label="Sectors & Industries"]');const cards=grid.locator(':scope > a');await expect(cards).toHaveCount(4);
  assert.equal(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),width>=1024?4:2);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await expect(page.locator('h1')).toHaveText('Sectors & Industries');
  await expect(page.locator('a[href^="/our-work"]')).toHaveCount(0);
  for(let i=0;i<sectors.length;i++){await expect(cards.nth(i)).toContainText(sectors[i].title);await expect(cards.nth(i)).toContainText(sectors[i].description);await expect(cards.nth(i)).toContainText('Client approval pending');await expect(cards.nth(i)).toHaveAttribute('href','/contact');}
  await grid.screenshot({path:`reference/sectors-${width}.png`});console.log(width,'four JSON sectors, correct columns, no overflow or old links');
 }
 await page.locator('#sector-001').click();await page.waitForURL('**/contact');
 for(const route of ['/our-work','/our-work/civil-dispute-resolution','/our-work/criminal-defence-strategy','/our-work/family-law-perspectives','/our-work/corporate-legal-advisory','/our-work/legal-risk-assessment']){await page.goto(base+route);await page.waitForURL('**/sectors-and-industries');}
 await page.goto(base);await expect(page.locator('#sectors-and-industries')).toHaveCount(1);await expect(page.locator('div[aria-label="Sectors & Industries"]').locator(':scope > a')).toHaveCount(4);await expect(page.locator('.site-header a[href="/sectors-and-industries"]')).toHaveText('Sectors & Industries');await expect(page.locator('.footer a[href="/sectors-and-industries"]')).toContainText('Sectors & Industries');await expect(page.locator('a[href^="/our-work"]')).toHaveCount(0);
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/practice-areas');await page.locator('.reading-room-display').scrollIntoViewIfNeeded();await expect(page.locator('.shelf-editions button')).toHaveCount(4,{timeout:20000});await expect(page.locator('.shelf-preparing')).toHaveCount(0);await expect(page.locator('canvas')).toBeVisible();await page.locator('#practice-company-law').click();await expect(page.locator('#reading-title')).toHaveText('Company Law');await page.getByRole('button',{name:'Back to Practice Areas'}).click();
 assert.deepEqual(errors,[]);console.log('Contact CTA, all six static legacy redirects, homepage/nav/footer labels and unchanged practice bookshelf passed; no browser errors');
}finally{await browser.close();}
