import { chromium, expect } from '@playwright/test';

const base = process.env.SALUS_TEST_URL || 'http://localhost:3100';
const key = 'salus-law-disclaimer-accepted-v1';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
const results = [];
const newPage = async (options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, ...options });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.disclaimerReview = { ready: null, opened: null, timers: [] };
    const originalTimeout = window.setTimeout.bind(window);
    window.setTimeout = (callback, delay, ...args) => {
      if (delay > 3900 && delay <= 4000) window.disclaimerReview.timers.push({ delay, at: performance.now() });
      return originalTimeout(callback, delay, ...args);
    };
    new MutationObserver(() => {
      if (document.documentElement?.dataset.salusIntro === 'ready' && !window.disclaimerReview.ready)
        window.disclaimerReview.ready = performance.now();
      if (document.querySelector('dialog[aria-labelledby="legal-disclaimer-title"][open]') && !window.disclaimerReview.opened)
        window.disclaimerReview.opened = performance.now();
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-salus-intro', 'open'] });
  });
  return { context, page };
};
const modal = page => page.getByRole('dialog', { name: 'Legal Disclaimer' });
const opened = async page => {
  await expect(modal(page)).toBeVisible({ timeout: 30000 });
  expect(await page.evaluate(() => document.querySelectorAll('dialog[open]').length)).toBe(1);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
};
const timing = async (page, label) => {
  const review = await page.evaluate(() => window.disclaimerReview);
  const elapsed = review.opened - review.ready;
  expect(elapsed).toBeGreaterThanOrEqual(4000);
  expect(elapsed).toBeLessThan(4300);
  expect(review.timers.some(timer => Math.abs(timer.delay - 4000) < 1)).toBe(true);
  results.push(`${label}: ${Math.round(elapsed)} ms from hero-ready signal (4000 ms timer after paint)`);
};
const fit = async page => {
  await modal(page).evaluate(node => Promise.all(node.getAnimations().map(animation => animation.finished)));
  const geometry = await modal(page).evaluate(node => {
    const rect = node.getBoundingClientRect();
    const actions = node.querySelector('footer').getBoundingClientRect();
    const logo = node.querySelector('img').getBoundingClientRect();
    const region = node.querySelector('[role="region"]');
    region.scrollTop = region.scrollHeight;
    const geometry = { inside: rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth,
      actionsVisible: actions.top >= rect.top && actions.bottom <= rect.bottom,
      logoVisible: logo.width > 0 && logo.height > 0, scrollable: region.scrollHeight > region.clientHeight,
      overflow: document.documentElement.scrollWidth > innerWidth };
    region.scrollTop = 0;
    return geometry;
  });
  expect(geometry).toMatchObject({ inside: true, actionsVisible: true, logoVisible: true, overflow: false });
};

try {
  // Real video ending + existing GSAP handoff; no simulated completion event.
  {
    const { context, page } = await newPage();
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state', 'playing');
    await expect(modal(page)).not.toBeVisible();
    await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state', 'complete', { timeout: 30000 });
    await expect(modal(page)).not.toBeVisible();
    await opened(page);
    await timing(page, 'Natural landing completion');
    await fit(page);
    await page.screenshot({ path: 'artifacts/legal-disclaimer-desktop.png' });
    await page.keyboard.press('Escape');
    await page.mouse.click(5, 5);
    await expect(modal(page)).toBeVisible();
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(await modal(page).evaluate(node => node.contains(document.activeElement))).toBe(true);
    }
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await modal(page).evaluate(node => node.contains(document.activeElement))).toBe(true);
    }
    await page.getByRole('button', { name: 'Decline', exact: true }).click();
    expect(await page.evaluate(key => sessionStorage.getItem(key), key)).toBeNull();
    await expect(page.getByText('Acknowledgement of the legal disclaimer is required')).toBeVisible();
    await page.getByRole('button', { name: 'Review Disclaimer Again' }).click();
    await expect(page.getByRole('button', { name: 'I Agree', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'I Agree', exact: true }).click();
    await expect(modal(page)).not.toBeVisible();
    expect(await page.evaluate(key => sessionStorage.getItem(key), key)).toBe('1');
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('DIALOG');
    await expect.poll(() => page.evaluate(() => document.activeElement === document.body)).toBe(false);
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About Us', exact: true }).click();
    await expect(page).toHaveURL(/\/about/);
    await expect(modal(page)).not.toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4300);
    await expect(modal(page)).not.toBeVisible();
    expect(await page.evaluate(() => window.disclaimerReview.timers.length)).toBe(0);
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4300);
    await expect(modal(page)).not.toBeVisible();
    results.push('Accept, decline/review, keyboard containment, Escape/backdrop blocking, same-session navigation and refresh passed');
    await context.close();
  }
  {
    const { context, page } = await newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /skip/i }).click();
    await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state', 'skipped');
    await opened(page);
    await timing(page, 'Skipped landing');
    await fit(page);
    await page.screenshot({ path: 'artifacts/legal-disclaimer-mobile.png' });
    await context.close();
  }
  // Navigation during countdown must immediately gate the destination.
  {
    const { context, page } = await newPage();
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /skip/i }).click();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About Us', exact: true }).click();
    await opened(page);
    await page.getByRole('button', { name: 'Decline', exact: true }).click();
    await page.goBack();
    await expect(page).toHaveURL(`${base}/`);
    await page.waitForTimeout(700);
    await opened(page);
    await expect(page.getByRole('button', { name: 'Review Disclaimer Again' })).toBeVisible();
    results.push('Countdown navigation and history navigation while declined stay gated');
    await context.close();
  }
  for (const [route, viewport] of [
    ['/practice-areas', { width: 820, height: 1180 }],
    ['/about', { width: 844, height: 390 }],
    ['/contact', { width: 390, height: 844 }],
  ]) {
    const { context, page } = await newPage({ viewport, reducedMotion: 'reduce' });
    await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
    await opened(page);
    await fit(page);
    expect(await modal(page).evaluate(node => getComputedStyle(node).animationName)).toBe('none');
    await page.screenshot({ path: `artifacts/legal-disclaimer-${viewport.width}x${viewport.height}.png` });
    await context.close();
  }
  {
    const { context, page } = await newPage({ reducedMotion: 'reduce' });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.salus-experience')).toHaveAttribute('data-intro-state', 'navigation-bypass');
    await opened(page);
    await timing(page, 'Reduced-motion homepage');
    await context.close();
  }
  // Denied storage still permits acceptance for the current app lifetime.
  {
    const { context, page } = await newPage({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new DOMException('Unavailable', 'SecurityError'); };
      Storage.prototype.setItem = () => { throw new DOMException('Unavailable', 'SecurityError'); };
    });
    await page.goto(`${base}/about`, { waitUntil: 'domcontentloaded' });
    await opened(page);
    await page.getByRole('button', { name: 'I Agree', exact: true }).click();
    await expect(modal(page)).not.toBeVisible();
    await context.close();
  }
  results.push('Fresh sessions, direct routes, tablet/mobile/landscape, reduced motion and unavailable storage passed');
  expect(errors).toEqual([]);
  console.log(results.map(result => `PASS ${result}`).join('\n'));
} finally {
  await browser.close();
}
