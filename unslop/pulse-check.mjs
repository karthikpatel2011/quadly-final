// Verify the white pulse card end to end: renders, opens, options list,
// pick one, reveal appears, CTA routes. One-off.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => {
  localStorage.setItem('quadly:token', '3717075f-3519-4cc7-9b51-c31e49c860e4');
  localStorage.setItem('quadly:theme', JSON.stringify('dark'));
});
await page.goto('http://localhost:5173/app', { waitUntil: 'networkidle' });
await page.waitForTimeout(2200);

const stage1 = await page.evaluate(() => ({
  card: Boolean(document.querySelector('.qs-pulsecard__card')),
  whiteBg: document.querySelector('.qs-pulsecard__card')?.getComputedStyle?.backgroundColor || getComputedStyle(document.querySelector('.qs-pulsecard__card') || document.body).backgroundColor,
  title: document.querySelector('.qs-pulsecard__title')?.textContent || null,
  cta: document.querySelector('.qs-pulsecard__cta')?.textContent || null,
}));
console.log('intro:', JSON.stringify(stage1));

await page.click('.qs-pulsecard__cta');
await page.waitForTimeout(300);
const opts = await page.evaluate(() => [...document.querySelectorAll('.qs-pulsecard__opt')].map((b) => b.textContent));
console.log('options:', JSON.stringify(opts));

await page.click('.qs-pulsecard__opt');
await page.waitForTimeout(300);
const reveal = await page.evaluate(() => ({
  verdict: document.querySelector('.qs-pulsecard__verdict')?.textContent || null,
  answer: document.querySelector('.qs-pulsecard__answer')?.textContent?.slice(0, 80) || null,
  changed: Boolean(document.querySelector('.qs-pulsecard__changed')),
  src: Boolean(document.querySelector('.qs-pulsecard__src')),
  cta2: [...document.querySelectorAll('.qs-pulsecard__cta')].map((b) => b.textContent).join('|'),
}));
console.log('reveal:', JSON.stringify(reveal));

await page.screenshot({ path: 'unslop/pulse-puzzle.png', fullPage: true });
console.log('saved: unslop/pulse-white.png');
await browser.close();
