import { chromium } from '@playwright/test';

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
  ],
});

const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

console.log('Navigating to http://localhost:3000...');
await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

// Skip intro immediately if present
const skipBtn = page.locator('.salus-intro-skip');
if (await skipBtn.isVisible()) {
  console.log('Skipping intro...');
  await skipBtn.click();
  await page.waitForTimeout(1000);
} else {
  await page.waitForTimeout(500);
}

// Make sure reveal elements are visible
await page.evaluate(() => {
  document.querySelectorAll('.reveal').forEach((e) => e.classList.add('revealed'));
  const intro = document.querySelector('.salus-intro');
  if (intro) intro.style.display = 'none';
});
await page.waitForTimeout(500);

// Capture Desktop 1440px About Us
console.log('Capturing Desktop 1440px About Us...');
const aboutSection = page.locator('.salus-about-atelier');
await aboutSection.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await aboutSection.screenshot({ path: 'reference/v2-about-1440.png' });

// Capture Desktop 1440px Practice Areas
console.log('Capturing Desktop 1440px Practice Areas...');
const practiceSection = page.locator('.salus-interactive-gallery');
await practiceSection.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await practiceSection.screenshot({ path: 'reference/v2-practice-1440.png' });

// Test Hover on Practice 03 (Family & Matrimonial Law)
console.log('Testing hover on Practice 03...');
const tab3 = page.locator('#practice-tab-family-matters');
await tab3.hover();
await page.waitForTimeout(500);
await practiceSection.screenshot({ path: 'reference/v2-practice-hover-1440.png' });

// Test Principle Click on About (02 Protection)
console.log('Testing click on Principle 02 Protection...');
const principle2 = page.locator('#principle-tab-protection');
await aboutSection.scrollIntoViewIfNeeded();
await principle2.click();
await page.waitForTimeout(500);
await aboutSection.screenshot({ path: 'reference/v2-about-protection-1440.png' });

// Test Tablet 768px
console.log('Testing Tablet 768px...');
await page.setViewportSize({ width: 768, height: 1000 });
await page.waitForTimeout(500);
await aboutSection.scrollIntoViewIfNeeded();
await aboutSection.screenshot({ path: 'reference/v2-about-768.png' });
await practiceSection.scrollIntoViewIfNeeded();
await practiceSection.screenshot({ path: 'reference/v2-practice-768.png' });

// Test Mobile 390px
console.log('Testing Mobile 390px...');
await page.setViewportSize({ width: 390, height: 850 });
await page.waitForTimeout(500);
await aboutSection.scrollIntoViewIfNeeded();
await aboutSection.screenshot({ path: 'reference/v2-about-390.png' });
await practiceSection.scrollIntoViewIfNeeded();
await practiceSection.screenshot({ path: 'reference/v2-practice-390.png' });

// Verify overflow on mobile
const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
console.log('Mobile 390px horizontal overflow:', hasOverflow);

// Test Detail Page Navigation & Back Link
console.log('Testing Detail Page Navigation & Back Link...');
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto('http://localhost:3000/practice-areas/civil-criminal-litigation', { waitUntil: 'networkidle' });
const backLink = page.locator('.detail-back');
console.log('Back link visible:', await backLink.isVisible());
console.log('Back link text:', await backLink.innerText());
await backLink.click();
await page.waitForURL('**/practice-areas', { timeout: 4000 });
console.log('Successfully navigated back to:', page.url());

console.log('Visual test completed. Console errors:', errors);
await browser.close();
