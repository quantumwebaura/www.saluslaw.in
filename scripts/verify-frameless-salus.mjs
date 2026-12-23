import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await page.goto('http://localhost:3000/about');
    const statue = page.locator('.statue-plaque-frame');
    await statue.scrollIntoViewIfNeeded();
    await expect(statue).toHaveCSS('border-top-width', '0px');
    await expect(statue).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(statue).toHaveCSS('box-shadow', 'none');
    await expect(statue.getByText('Goddess Salus', { exact: true })).toBeVisible();
    expect(await statue.locator('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await statue.screenshot({ path: `reference/frameless-salus-${width}.png` });
    console.log(`PASS ${width}: frameless statue, loaded photograph, caption visible, no overflow`);
    await page.close();
  }
} finally {
  await browser.close();
}
