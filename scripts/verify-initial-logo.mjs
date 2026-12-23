import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error' && /hydration/i.test(message.text())) errors.push(message.text()); });
    await page.goto('http://localhost:3000');
    await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state', 'complete', { timeout: 20000 });
    const header = page.locator('.site-header');
    const initial = header.locator('.header-stacked-logo');
    const scrolled = header.locator('.header-horizontal-logo');
    for (const image of [initial, scrolled]) {
      expect(await image.evaluate(async image => { await image.decode(); return image.complete && image.naturalWidth > 0; })).toBe(true);
    }
    await expect(initial).toBeVisible();
    expect(await initial.evaluate(image => +getComputedStyle(image).opacity)).toBe(1);
    const height = (await header.boundingBox()).height;
    await page.evaluate(() => scrollTo({ top: document.querySelector('.salus-experience').getBoundingClientRect().bottom + scrollY + 10, behavior: 'instant' }));
    await expect(scrolled).toBeVisible();
    await expect(initial).toBeHidden();
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(initial).toBeVisible();
    await expect(scrolled).toBeHidden();
    expect((await header.boundingBox()).height).toBe(height);
    expect(errors).toEqual([]);
    console.log(`PASS ${width}px: normal intro, both images decoded, top / scroll / return, stable header, no hydration errors`);
    await page.close();
  }
} finally { await browser.close(); }
