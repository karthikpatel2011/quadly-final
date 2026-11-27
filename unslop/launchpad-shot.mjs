// Launchpad screenshot + probe.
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
await page.goto('http://localhost:5173/app/launchpad', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const rows = await page.evaluate(() => document.querySelectorAll('.lp-row').length);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log(`launchpad: rows=${rows} overflow=${overflow > 0 ? overflow + 'px ⚠' : 'none ✓'}`);
await page.screenshot({ path: 'unslop/launchpad-1280.png', fullPage: true });
await browser.close();
console.log('saved: unslop/launchpad-1280.png');
