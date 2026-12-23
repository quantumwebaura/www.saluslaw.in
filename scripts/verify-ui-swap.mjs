import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const works=JSON.parse(fs.readFileSync('data/works.json','utf8'));
const practices=[['civil-criminal-litigation','Civil & Criminal Litigation'],['family-law','Family Law'],['company-law','Company Law'],['legal-advisory-consultancy','Legal Advice & Consultancy']];
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',error=>errors.push(error.message));
 const base='http://127.0.0.1:3100';
 await page.goto(base+'/practice-areas');await page.locator('.reading-room-display').scrollIntoViewIfNeeded();
 await expect(page.locator('.shelf-editions button')).toHaveCount(4,{timeout:20000});await expect(page.locator('.shelf-preparing')).toHaveCount(0);await expect(page.locator('canvas')).toBeVisible();
 for(const [slug,title] of practices){
  const button=page.locator('#practice-'+slug);await button.click();await expect(page.locator('dialog[open]')).toBeVisible();await expect(page.locator('#reading-title')).toHaveText(title);await expect(page.locator('dialog a')).toHaveAttribute('href','/practice-areas/'+slug);
  await page.getByRole('button',{name:'Back to Practice Areas'}).click();await expect(page.locator('dialog[open]')).toHaveCount(0);await expect(button).toBeFocused();
 }
 await page.waitForTimeout(800);await page.locator('.reading-room').screenshot({path:'reference/swap-practices-1440.png'});
 for(const [slug,title] of practices){await page.goto(base+'/practice-areas/'+slug);await expect(page.locator('h1')).toHaveText(title);await page.getByRole('link',{name:'Back to Practice Areas'}).click();await page.waitForURL(url=>url.pathname==='/practice-areas');await expect(page.locator('#practice-'+slug)).toHaveCount(1);}
 console.log('Four 3D practices, selection animation, dialog titles, detail routes and focus/back navigation passed');
 for(const width of [1440,1280,768,390]){
  await page.setViewportSize({width,height:1000});await page.goto(base+'/our-work');
  const grid=page.getByLabel('Our Works',{exact:true});const cards=grid.locator(':scope > a');await expect(cards).toHaveCount(5);await expect(page.locator('canvas,.reading-room')).toHaveCount(0);
  assert.equal(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),width>=1024?4:2);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await grid.screenshot({path:`reference/swap-works-${width}.png`});
  await page.goto(base+'/practice-areas');await page.locator('.reading-room-display').scrollIntoViewIfNeeded();
  if(width<1001){await expect(page.locator('.spine-volume')).toHaveCount(4);await page.locator('#practice-family-law').click();await expect(page.locator('#reading-title')).toHaveText('Family Law');await page.getByRole('button',{name:'Back to Practice Areas'}).click();}
  else await expect(page.locator('.shelf-editions button')).toHaveCount(4);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(width===390)await page.locator('.reading-room').screenshot({path:'reference/swap-practices-390.png'});
 }
 await page.goto(base+'/our-work');
 for(const work of works){const card=page.locator('#volume-'+work.id);await expect(card).toContainText(work.title);await expect(card).toContainText(work.summary);await expect(card).toContainText('Draft / Demo placeholder');await expect(card).toContainText('Explore Work');await card.click();await expect(page.locator('h1')).toHaveText(work.title);await page.getByRole('link',{name:'Back to Our Works'}).first().click();await page.waitForURL(url=>url.pathname==='/our-work');await expect(page.locator('#volume-'+work.id)).toHaveCount(1);}
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/our-work');const first=page.locator('#volume-work-001');await first.hover();await page.waitForTimeout(400);assert.equal(await first.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(52, 33, 27)');
 await page.goto(base);await expect(page.locator('#practice-library')).toHaveCount(1);await expect(page.getByLabel('Our Works',{exact:true}).locator(':scope > a')).toHaveCount(5);await expect(page.locator('.salus-experience')).toHaveCount(1);
 assert.deepEqual(errors,[]);console.log('Five JSON draft cards, responsive grids, mobile practice selection, card hover, all work routes/back links and homepage integration passed; no browser errors');
}finally{await browser.close();}
