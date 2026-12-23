import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.addInitScript(() => sessionStorage.setItem('salus:intro-seen:v4', '1'));
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  for (const width of (process.argv.length > 2 ? process.argv.slice(2).map(Number) : [1440, 768, 390, 320])) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('http://127.0.0.1:3100', { waitUntil: 'networkidle' });
    const skip = page.getByRole('button', { name: 'Skip intro' });
    if (await skip.isVisible()) await skip.click();
    await skip.waitFor({ state: 'hidden' });
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('section[aria-labelledby="approach-heading"]');
    await section.scrollIntoViewIfNeeded();
    const cards = section.locator('article');
    assert.equal(await cards.count(), 3);
    const measurements = await cards.evaluateAll(nodes => nodes.map(node => {
      const box = node.getBoundingClientRect();
      const css = getComputedStyle(node);
      const heading = node.querySelector('h3').getBoundingClientRect();
      const description = node.querySelector('p').getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height, headingOffset: heading.top - box.top, descriptionOffset: description.top - box.top, contentBottom: description.bottom - box.top, background: css.backgroundColor, font: css.fontFamily };
    }));
    assert.ok(measurements.every(card => Math.abs(card.height - measurements[0].height) < 1));
    assert.ok(measurements.every(card => Math.abs(card.headingOffset - measurements[0].headingOffset) < 1));
    assert.ok(measurements.every(card => Math.abs(card.descriptionOffset - measurements[0].descriptionOffset) < 1));
    assert.ok(measurements.every(card => card.headingOffset < card.height / 2 && card.contentBottom < card.height));
    assert.ok(measurements.every(card => card.background === 'rgb(220, 216, 207)'));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    if (width >= 768) assert.ok(measurements.every(card => card.y === measurements[0].y));
    else assert.ok(measurements.every(card => card.x === measurements[0].x));
    await section.screenshot({ path: `reference/approach-redesign-${width}.png` });
    if (width === 1440) {
      await cards.first().hover();
      await page.waitForTimeout(350);
      assert.equal(await cards.first().evaluate(node => getComputedStyle(node).transform), 'matrix(1, 0, 0, 1, 0, -4)');
      await section.screenshot({ path: 'reference/approach-redesign-hover.png' });
    }
    console.log(JSON.stringify({ width, measurements, overflow: false }));
  }
  assert.deepEqual(errors, []);
  console.log('Chrome verification passed; no page errors.');
} finally {
  await browser.close();
}