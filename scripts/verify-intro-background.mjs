import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { chromium } from '@playwright/test';

const base = process.env.SALUS_INTRO_TEST_URL ?? 'http://localhost:3000';
const output = process.env.SALUS_INTRO_TEST_OUTPUT ?? 'artifacts/salus-intro';
const viewports = [
  { width: 1920, height: 950 },
  { width: 1440, height: 750 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024, touch: true },
  { width: 390, height: 844, touch: true, scale: 2 },
  { width: 390, height: 620, touch: true },
];

async function reviewPixels(screenshot, info) {
  const image = await loadImage(screenshot);
  assert.equal(image.width, info.canvasWidth);
  assert.equal(image.height, info.canvasHeight);
  const canvas = createCanvas(image.width, image.height);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);

  const aspect = info.videoWidth / info.videoHeight;
  const left = Math.ceil((image.width - Math.min(image.width, image.height * aspect)) / 2);
  const top = Math.ceil((image.height - Math.min(image.height, image.width / aspect)) / 2);
  assert.ok(left > 1 || top > 1, 'This viewport should exercise letterboxing');
  const strips = left > 1
    ? [[0, left - 1, left], [image.width - 1, image.width - left, image.width - left - 1]].map(indices =>
      indices.map(x => context.getImageData(x, 0, 1, image.height).data))
    : [[0, top - 1, top], [image.height - 1, image.height - top, image.height - top - 1]].map(indices =>
      indices.map(y => context.getImageData(0, y, image.width, 1).data));

  let difference = 0;
  for (const [outside, boundary, inside] of strips) {
    for (let i = 0; i < inside.length; i += 1) {
      difference = Math.max(difference, Math.abs(outside[i] - inside[i]), Math.abs(boundary[i] - inside[i]));
    }
  }

  const centre = context.getImageData(Math.floor(image.width * .4), Math.floor(image.height * .4), Math.floor(image.width * .2), Math.floor(image.height * .2)).data;
  const brightPixels = centre.reduce((count, value, index) => count + Number(index % 4 === 0 && value > 115), 0);
  return { difference, brightPixels, axis: left > 1 ? 'vertical' : 'horizontal' };
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.SALUS_INTRO_TEST_BROWSER ?? 'chrome' });
try {
  for (const { width, height, touch = false, scale = 1 } of viewports) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: scale });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      sessionStorage.setItem('salus-law-disclaimer-accepted-v1', '1');
      window.introReview = {};
      document.addEventListener('ended', event => {
        const video = event.target;
        if (!video.classList.contains('salus-intro-video')) return;
        const quality = video.getVideoPlaybackQuality();
        window.introReview.frames = quality.totalVideoFrames;
        window.introReview.dropped = quality.droppedVideoFrames;
      }, true);
      document.addEventListener('transitionend', event => {
        if (event.target.classList.contains('salus-intro') && event.propertyName === 'opacity') window.introReview.fade = event.elapsedTime;
      }, true);
    });
    try {
      const response = await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
      assert.equal(response?.status(), 200);
      // Force an unrelated colour behind the video and hide the dev indicator.
      // A CSS letterbox or a hole in the compositor would show up in the screenshots.
      await page.addStyleTag({ content: 'html { --salus-intro-background: #d800a0 !important; } nextjs-portal { display: none; }' });
      const canvas = page.locator('.salus-intro-canvas[data-ready="true"]');
      await canvas.waitFor({ state: 'visible' });
      const cdp = await page.context().newCDPSession(page);
      const capture = async label => {
        const png = scale === 1
          ? Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')
          : await page.screenshot({ scale: 'device' });
        await writeFile(path.join(output, `${width}x${height}-${label}.png`), png);
        return png;
      };
      const samples = [];
      for (const target of [.3, 1.5, 3.2, 5.3, 6.05]) {
        await page.waitForFunction(time => {
          const video = document.querySelector('.salus-intro-video');
          return video && !video.paused && !video.ended && video.currentTime >= time;
        }, target, { timeout: 12000 });
        const info = await canvas.evaluate(frame => {
          const video = frame.parentElement.querySelector('video');
          const { top, left, width, height } = frame.getBoundingClientRect();
          const style = getComputedStyle(video);
          return {
            time: video.currentTime, duration: video.duration, paused: video.paused,
            videoWidth: video.videoWidth, videoHeight: video.videoHeight,
            canvasWidth: frame.width, canvasHeight: frame.height,
            bounds: [left, top, width, height], fit: style.objectFit, position: style.objectPosition,
          };
        });
        assert.ok(!info.paused && info.time >= target && info.time < info.duration);
        assert.deepEqual(info.bounds, [0, 0, width, height]);
        assert.equal(info.duration, 6.666667);
        assert.equal(info.fit, 'contain');
        assert.equal(info.position, '50% 50%');
        const pixels = await reviewPixels(await capture(`frame-${target.toFixed(2)}`), info);
        assert.ok(pixels.difference <= 1, `${width}x${height} at ${info.time.toFixed(2)}s: ${pixels.axis} boundary differs by ${pixels.difference}`);
        samples.push({ time: info.time, ...pixels });
      }
      assert.ok(new Set(samples.map(sample => sample.brightPixels)).size > 2, 'The logo should animate in the canvas');
      await page.waitForFunction(() => {
        const intro = document.querySelector('.salus-intro[data-fading=true]');
        return intro && Number(getComputedStyle(intro).opacity) < .88;
      });
      assert.equal(await canvas.evaluate(frame => getComputedStyle(frame).visibility), 'visible');
      await capture('homepage-fade');
      await page.waitForFunction(() => document.querySelector('.salus-experience')?.dataset.introState === 'complete' && !document.querySelector('.salus-intro'));
      const playback = await page.evaluate(() => window.introReview);
      assert.equal(playback.fade, .5);
      assert.ok(playback.frames > 0);
      assert.deepEqual(errors, []);
      console.log(`${width}x${height} @${scale}x`, JSON.stringify({ samples, playback }));
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
