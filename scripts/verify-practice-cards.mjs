import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ reducedMotion: 'reduce' });
const base = 'http://127.0.0.1:3100';
const titles = ['Civil & Criminal Litigation','Family Law','Company Law','Legal Advice & Consultancy'];
try {
  for (const width of [1440,1280,768,390,320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(base + '/practice-areas');
    const grid = page.getByLabel('Practice areas', {exact:true});
    await grid.scrollIntoViewIfNeeded();
    const cards = grid.locator(':scope > a');
    assert.equal(await cards.count(),4);
    const metrics = await grid.evaluate(el => ({ columns: getComputedStyle(el).gridTemplateColumns.split(' ').length, boxes: [...el.children].map(c => { const b=c.getBoundingClientRect();return {top:b.top,height:b.height,width:b.width,overflow:c.scrollWidth>c.clientWidth}; }), overflow: document.documentElement.scrollWidth>innerWidth }));
    assert.equal(metrics.columns,width>=1024?4:2);
    assert.equal(metrics.overflow,false);
    assert.equal(metrics.boxes.some(b=>b.overflow),false);
    for (const b of metrics.boxes) for (const other of metrics.boxes.filter(o=>Math.abs(o.top-b.top)<1)) assert.ok(Math.abs(other.height-b.height)<1);
    await grid.screenshot({path:`reference/practice-cards-${width}.png`});
    console.log(width, 'columns, equal row heights and overflow passed');
  }
  const links = await page.getByLabel('Practice areas',{exact:true}).locator(':scope > a').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
  for(let i=0;i<links.length;i++) {
    const response = await page.goto(base+links[i]);
    assert.equal(response.status(),200);
    assert.equal(await page.locator('h1').innerText(),titles[i]);
    await page.getByRole('link',{name:'Back to Practice Areas',exact:false}).click();
    await page.waitForURL(url => url.pathname === '/practice-areas');
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/practice-areas');
  const card = page.getByLabel('Practice areas',{exact:true}).locator(':scope > a').first();
  await card.focus();
  assert.equal(await card.evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
  await card.hover();
  assert.equal(await card.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(52, 33, 27)');
  await page.screenshot({path:'reference/practice-cards-focus.png'});
  const touch = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const mobile = await touch.newPage();
  await mobile.goto(base+'/practice-areas');
  await mobile.getByLabel('Practice areas',{exact:true}).locator(':scope > a').first().tap();
  await mobile.waitForURL('**/practice-areas/civil-criminal-litigation');
  assert.equal(await mobile.locator('h1').innerText(),'Civil & Criminal Litigation');
  await touch.close();
  await page.goto(base);
  assert.equal(await page.getByLabel('Practice areas',{exact:true}).locator(':scope > a').count(),4);
  console.log('All four official matching detail routes, back links, keyboard focus, hover, mobile tap and homepage grid passed');
} finally { await browser.close(); }
