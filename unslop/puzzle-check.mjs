// Puzzle card end-to-end: intro → guess → pick → reveal, completion persists
// across reload (server-tracked per student), compact size + white chip.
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

const intro = await page.evaluate(() => ({
  card: Boolean(document.querySelector('.qs-pulsecard__card')),
  cardBg: getComputedStyle(document.querySelector('.qs-pulsecard__card')).backgroundColor,
  peek: getComputedStyle(document.querySelector('.qs-pulsecard'), '::before').backgroundColor,
  tag: getComputedStyle(document.querySelector('.qs-pulsecard__tag')).backgroundColor,
  height: Math.round(document.querySelector('.qs-pulsecard__card').getBoundingClientRect().height),
  headline: document.querySelector('.qs-pulsecard__title')?.textContent,
}));
console.log('intro:', JSON.stringify(intro));

await page.click('.qs-pulsecard__cta');
await page.waitForTimeout(200);
const opts = await page.evaluate(() => [...document.querySelectorAll('.qs-pulsecard__opt')].map((b) => b.textContent.slice(0, 30)));
console.log('options:', JSON.stringify(opts));

await page.click('.qs-pulsecard__opt');
await page.waitForTimeout(600);
const reveal = await page.evaluate(() => ({
  verdict: document.querySelector('.qs-pulsecard__verdict')?.textContent,
  src: Boolean(document.querySelector('.qs-pulsecard__src')),
}));
console.log('reveal:', JSON.stringify(reveal));
await page.screenshot({ path: 'unslop/puzzle-card-completed.png', fullPage: true });

await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
const persisted = await page.evaluate(() => ({
  badge: document.querySelector('.qs-pulsecard__donebadge')?.textContent || null,
  nextin: document.querySelector('.qs-pulsecard__nextin')?.textContent || null,
  story: Boolean(document.querySelector('.qs-pulsecard__story')),
}));
console.log('after reload (completed state):', JSON.stringify(persisted));
await page.screenshot({ path: 'unslop/home-1280-puzzle.png', fullPage: true });
console.log('saved: unslop/home-1280-puzzle.png, unslop/puzzle-card-completed.png');
await browser.close();
