import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage({reducedMotion:'reduce'});
try {
for (const width of [1440,390]) {
  await page.setViewportSize({width,height:1000});
  await page.goto('http://127.0.0.1:3100',{waitUntil:'domcontentloaded'});
  const shelf=page.locator('#practice-library .reading-room-display');
  await shelf.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const result=await shelf.evaluate(el=>({image:getComputedStyle(el).backgroundImage,outerImage:getComputedStyle(el.closest('section')).backgroundImage,headingBackground:getComputedStyle(el.closest('section').querySelector('.reading-room-heading')).backgroundColor,overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(result.image,'none');
  assert.ok(result.outerImage.includes('practice-bookshelf.jpeg'));
  assert.equal(result.headingBackground,'rgba(0, 0, 0, 0)');
  assert.equal(result.overflow,false);
  await page.locator('#practice-library').screenshot({path:`reference/walnut-books-${width}.png`});
  console.log(width,result);
}
} finally {await browser.close();}