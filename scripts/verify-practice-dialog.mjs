import { chromium, expect } from '@playwright/test';
import books from '../data/practice-books.json' with { type: 'json' };
import fs from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const errors = [], resourceErrors = [], report = [];
  for (const width of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().startsWith('Failed to load resource:')) errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) resourceErrors.push({ status: response.status(), url: response.url() }); });
  await page.goto(process.env.PRACTICE_TEST_URL || 'http://localhost:3000/practice-areas');
  await page.locator('#practice-library').scrollIntoViewIfNeeded();
  await page.locator('.bookshelf[data-artwork-ready=true]').waitFor({ timeout: 60000 });
  const stage = page.locator('.bookshelf-stage');
  for (let index = 0; index < books.length; index++) {
  if (process.env.PRACTICE_POINTER_ONLY && ![0, 8, 12].includes(index)) continue;
  await stage.focus();
  if (process.env.PRACTICE_POINTER_ONLY) {
    await page.waitForTimeout(700);
    const layout = JSON.parse(await page.locator('.bookshelf').getAttribute('data-book-layout'));
    const canvas = stage.locator('canvas');
    const cameraData = JSON.parse(await canvas.getAttribute('data-camera'));
    const camera = new PerspectiveCamera();
    camera.position.fromArray(cameraData.position);
    camera.quaternion.fromArray(cameraData.quaternion);
    camera.projectionMatrix.fromArray(cameraData.projection);
    camera.updateMatrixWorld();
    const book = layout[index];
    const point = new Vector3(book.x, book.restY, book.depth / 2).project(camera);
    const bounds = await canvas.boundingBox();
    await page.mouse.click(bounds.x + (point.x + 1) * bounds.width / 2, bounds.y + (1 - point.y) * bounds.height / 2);
  } else {
  for (let step = 0; step < books.length; step++) await page.keyboard.press('ArrowLeft');
  for (let step = 0; step < index; step++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  }
  await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase', 'details', { timeout: 30000 });
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('h2')).toHaveText(books[index].title);
  await expect(dialog.locator('.reading-lede')).not.toBeEmpty();
  await expect(dialog.getByRole('link', { name: /Explore Practice/ })).toHaveAttribute('href', `/practice-areas/${books[index].slug}`);
  await expect(dialog.getByRole('button', { name: /Back/ })).toBeFocused();
  await expect(dialog).toHaveCSS('opacity', '1', { timeout: 15000 });
  const measurement = await dialog.evaluate(dialog => {
    const style = getComputedStyle(dialog);
    return { open: dialog.open, modal: dialog.matches(':modal'), rect: dialog.getBoundingClientRect().toJSON(), styles: Object.fromEntries(['position', 'inset', 'margin', 'display', 'opacity', 'visibility', 'transform', 'width', 'height', 'maxHeight', 'backgroundColor', 'color', 'overflow', 'animation'].map(key => [key, style[key]])), text: dialog.textContent };
  });
  expect(measurement.rect.height).toBeGreaterThan(100);
  expect(measurement.rect.x).toBeGreaterThanOrEqual(0);
  expect(measurement.rect.y).toBeGreaterThanOrEqual(0);
  expect(measurement.rect.right).toBeLessThanOrEqual(width);
  expect(measurement.rect.bottom).toBeLessThanOrEqual(900);
  expect(measurement.styles.opacity).toBe('1');
  report.push({ width, book: books[index].title, ...measurement });
  fs.writeFileSync('reference/practice-dialog-report.json', JSON.stringify({ report, errors, resourceErrors }, null, 2));
  if ([0, 8, 12].includes(index)) await page.screenshot({ path: `reference/practice-dialog-${width}-${index}.png` });
  if (index % 2) await page.keyboard.press('Escape');
  else await dialog.getByRole('button', { name: /Back/ }).click();
  await expect(page.locator('#practice-library')).toHaveAttribute('data-book-phase', 'idle', { timeout: 15000 });
  await expect(stage).toBeFocused();
  console.log(`PASS ${width}: ${books[index].title}, visible details, correct link, close and focus restored`);
  }
  await page.close();
  }
  console.log('Resource errors:', JSON.stringify(resourceErrors));
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
