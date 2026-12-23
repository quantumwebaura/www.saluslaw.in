import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
import vm from 'node:vm';
const works=JSON.parse(fs.readFileSync('data/works.json','utf8'));
assert.equal(works.length,5);assert.equal(new Set(works.map(w=>w.slug)).size,5);
const adapter=ts.transpileModule(fs.readFileSync('data/works.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
const edited=structuredClone(works);edited[0].title='JSON edit verification';edited[0].summary='Updated from JSON';
const sandbox={exports:{},require:()=>edited};vm.runInNewContext(adapter,sandbox);
assert.equal(sandbox.exports.shelfWorks.length,5);assert.equal(sandbox.exports.shelfWorks[0].title,edited[0].title);assert.equal(sandbox.exports.shelfWorks[0].summary,edited[0].summary);
console.log('JSON edits flow through to shelf content; five unique slugs');
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 page.on('pageerror',error=>errors.push(error.message));
 const base='http://127.0.0.1:3100';
 await page.goto(base+'/our-work');
 await page.locator('.reading-room-display').scrollIntoViewIfNeeded();
 await expect(page.locator('.shelf-editions button')).toHaveCount(5,{timeout:20000});
 await expect(page.locator('canvas')).toBeVisible();
 for(const work of works){
  const button=page.locator('#volume-'+work.id);
  await button.click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect(page.locator('#reading-title')).toHaveText(work.title);
  await expect(page.locator('dialog')).toContainText(work.description);
  await expect(page.locator('dialog')).toContainText(work.approach);
  await expect(page.locator('dialog')).toContainText('Demo placeholder');
  await expect(page.locator('dialog h3')).toHaveText(['Approach']);
  await expect(page.locator('dialog a')).toHaveAttribute('href','/our-work/'+work.slug);
  await page.getByRole('button',{name:'Back to Our Works'}).click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(button).toBeFocused();
 }
 console.log('Five 3D volume selections, work fields and focus return passed');
 for(const work of works){
  const response=await page.goto(base+'/our-work/'+work.slug);assert.equal(response.status(),200);
  await expect(page.locator('h1')).toHaveText(work.title);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
  await expect(page.locator('article')).toContainText(work.description);
  await expect(page.locator('article')).toContainText(work.approach);
  await expect(page.locator('article img')).toHaveCount(0);
  await page.getByRole('link',{name:'Back to Our Works'}).first().click();
  await page.waitForURL('**/our-work#volume-'+work.id);
 }
 console.log('Five standalone routes, noindex and back navigation passed');
 for(const width of [1440,1280,768,390]){
  await page.setViewportSize({width,height:1000});await page.goto(base+'/our-work');
  await page.locator('.reading-room-display').scrollIntoViewIfNeeded();
  if(width<=768) await expect(page.locator('.spine-volume')).toHaveCount(5);else { await expect(page.locator('.shelf-editions button')).toHaveCount(5); await expect(page.locator('.shelf-preparing')).toHaveCount(0); await expect(page.locator('canvas')).toBeVisible(); await page.waitForTimeout(1000); }
  await page.evaluate(()=>document.querySelectorAll('.reveal').forEach(el=>el.classList.add('revealed')));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`reference/compliance-works-${width}.png`,fullPage:true});
  if(width===390){await page.locator('#volume-work-005').tap({force:true}).catch(()=>page.locator('#volume-work-005').click());await expect(page.locator('#reading-title')).toHaveText(works[4].title);await page.keyboard.press('Escape');}
 }
 for(const route of ['about','contact','practice-areas']){
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/'+route);
  await expect(page.locator('.site-header')).toHaveCount(1);
  await expect(page.locator('.site-header .brand img')).toHaveAttribute('src',/Primary%20Logo%20Brown|Primary Logo Brown/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.evaluate(()=>document.querySelectorAll('.reveal').forEach(el=>el.classList.add('revealed')));
  await page.screenshot({path:`reference/compliance-after-${route}.png`,fullPage:true});
 }
 await expect(page.getByLabel('Practice areas',{exact:true}).locator(':scope > a')).toHaveCount(4);
 await expect(page.getByRole('link',{name:'Property Disputes',exact:true})).toHaveCount(0);
 for(const slug of ['civil-criminal-litigation','family-law','company-law','legal-advisory-consultancy']){
  await page.goto(base+'/practice-areas/'+slug);await expect(page.locator('h1')).not.toBeEmpty();await expect(page.getByRole('link',{name:'Back to Practice Areas'})).toBeVisible();
 }
 await page.goto(base+'/contact');await expect(page.locator('a[href^="mailto:"],a[href^="tel:"]')).toHaveCount(0);
 await page.getByLabel('Your name',{exact:true}).fill('Demo visitor');await page.getByLabel('Email address',{exact:true}).fill('demo@example.com');await page.getByLabel('A brief introduction').fill('Test inquiry draft');await page.getByRole('button',{name:'Prepare inquiry draft'}).click();await expect(page.getByRole('status')).toContainText('It has not been sent.');
 console.log('Responsive shelf, shared header, confirmed practice routes and honest contact form passed');
 assert.deepEqual(errors,[]);console.log('No browser page errors');
}finally{await browser.close();}
