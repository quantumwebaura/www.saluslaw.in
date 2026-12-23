import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  for (const width of [1440, 1024, 768, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    for (const route of ['/about', '/contact']) {
      await page.goto(`http://localhost:3000${route}`);
      await page.evaluate(() => document.fonts.ready);
      const heading = page.locator('main h1');
      await expect(heading).toHaveCount(1);
      const box = await heading.evaluate(el => {
        const range = document.createRange(); range.selectNodeContents(el);
        const rect = range.getBoundingClientRect();
        return { center: rect.x + rect.width / 2, height: rect.height, size: parseFloat(getComputedStyle(el).fontSize), left: rect.left, right: rect.right, italic: getComputedStyle(el.querySelector('em')).fontStyle };
      });
      expect(Math.abs(box.center - width / 2)).toBeLessThan(3);
      expect(box.height).toBeLessThan(box.size * 1.6);
      expect(box.left).toBeGreaterThan(0); expect(box.right).toBeLessThan(width);
      expect(box.italic).toBe('italic');
      if (route === '/about') {
        await expect(page.locator('main > .page-header')).toHaveCount(0);
        await expect(page.locator('.margin-note')).toHaveCount(0);
        await expect(page.locator('.microtext-cell')).toHaveCount(4);
        const image = page.locator('.about-meeting-photo');
        expect(await image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
        await image.hover();
        expect(await image.getAttribute('style')).toContain('translate');
        await page.mouse.move(0, 0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if ([1440, 390].includes(width)) {
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await page.screenshot({ path: `reference/${route.slice(1)}-centered-${width}.png` });
      }
      if (route === '/about') {
        const closure = page.locator('.contact-closure');
        await closure.scrollIntoViewIfNeeded();
        const metrics = await closure.locator('h2').evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); const r = range.getBoundingClientRect(); return {center:r.x+r.width/2}; });
        expect(Math.abs(metrics.center - width / 2)).toBeLessThan(3);
        await expect(closure.locator('.circle-link')).toHaveAttribute('href', '/contact');
        if ([1440, 390].includes(width)) await closure.screenshot({ path: `reference/contact-closure-centered-${width}.png` });
        await closure.locator('.circle-link').click();
        await page.waitForURL('**/contact');
      }
      console.log(`PASS ${route} ${width}: centered, single-line, italic, no overflow`);
    }
    await page.close();
  }
  expect(errors).toEqual([]);
} finally { await browser.close(); }
