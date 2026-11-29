// Sidebar walkthrough: rail items, Practice drill-down, sub-item navigation.
// Run from frontend/ so playwright resolves.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const token = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate((t) => {
  localStorage.setItem('quadly:token', t);
  localStorage.setItem('quadly:email', 'persist3.1793502924@quadly.dev');
}, token);

// 1) /app — the rail with the seven items
await page.goto('http://localhost:5173/app', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const items = await page.locator('.qd-rail__item').allTextContents();
console.log('RAIL:', items.map((t) => t.trim().replace(/\s+/g, ' ')).join(' | '));
console.log('URL:', page.url(), '| TITLE:', await page.title());
await page.screenshot({ path: '../unslop/sidebar-home.png' });

// 2) click Practice — drills open, four sub-items appear
await page.getByRole('button', { name: 'Practice' }).click();
await page.waitForTimeout(400);
const subs = await page.locator('.qd-rail__item--sub').allTextContents();
console.log('SUBS:', subs.map((t) => t.trim()).join(' | '));
console.log('URL:', page.url());
await page.screenshot({ path: '../unslop/sidebar-practice-open.png' });

// 3) click SOC Shift — navigates inside Practice
await page.getByRole('button', { name: 'SOC Shift' }).click();
await page.waitForTimeout(400);
console.log('AFTER SOC SHIFT — URL:', page.url(), '| TITLE:', await page.title());
const subsAfter = await page.locator('.qd-rail__item--sub').count();
console.log('subs still open:', subsAfter);

// 4) click Home — folds Practice back
await page.getByRole('button', { name: 'Home' }).click();
await page.waitForTimeout(400);
console.log('AFTER HOME — URL:', page.url(), '| subs visible:', await page.locator('.qd-rail__item--sub').count());
await page.screenshot({ path: '../unslop/sidebar-home-folded.png' });

// 5) deep link straight into a sub-item
await page.goto('http://localhost:5173/app/practice/incident-week', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
console.log('DEEP LINK — URL:', page.url(), '| TITLE:', await page.title(), '| subs open:', await page.locator('.qd-rail__item--sub').count());

await browser.close();
