// Capture page errors on /app — one-off debug for the blank Home.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
page.on('console', (m) => {
  if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 400));
});
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => {
  localStorage.setItem('quadly:token', '3717075f-3519-4cc7-9b51-c31e49c860e4');
});
await page.goto('http://localhost:5173/app', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const text = await page.evaluate(() => document.body.innerText.slice(0, 300));
console.log('BODY:', JSON.stringify(text));
await browser.close();
