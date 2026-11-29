// Sidebar walkthrough: rail items, Practice drill-down (animated fold),
// sub-item navigation, fold-back, deep link. Run from frontend/.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const token = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const visSubs = () => page.evaluate(() => { const b = document.querySelector('.qd-rail__sub'); return b ? Math.round(b.getBoundingClientRect().height) : -1; });

await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate((t) => {
  localStorage.setItem('quadly:token', t);
  localStorage.setItem('quadly:email', 'persist3.1793502924@quadly.dev');
}, token);

// 1) /app — the rail with the seven items, Practice folded
await page.goto('http://localhost:5173/app', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const items = await page.locator('.qd-rail__item').allTextContents();
console.log('RAIL:', items.map((t) => t.trim().replace(/\s+/g, ' ')).join(' | '));
console.log('URL:', page.url(), '| TITLE:', await page.title(), '| bar height:', await visSubs());
await page.screenshot({ path: '../unslop/sidebar-home.png' });

// 2) click Practice — unfolds with the stagger
await page.getByRole('button', { name: 'Practice' }).click();
await page.waitForTimeout(600);
console.log('OPEN — bar height:', await visSubs(), '| URL:', page.url());
await page.screenshot({ path: '../unslop/sidebar-practice-open.png' });

// 3) click SOC Shift — navigates inside Practice, bar stays open
await page.getByRole('button', { name: 'SOC Shift' }).click();
await page.waitForTimeout(400);
console.log('AFTER SOC SHIFT — URL:', page.url(), '| TITLE:', await page.title(), '| bar height:', await visSubs());

// 4) click Home — folds Practice back (animated)
await page.getByRole('button', { name: 'Home' }).click();
await page.waitForTimeout(600);
console.log('AFTER HOME — URL:', page.url(), '| bar height:', await visSubs());
await page.screenshot({ path: '../unslop/sidebar-home-folded.png' });

// 5) deep link straight into a sub-item
await page.goto('http://localhost:5173/app/practice/incident-week', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
console.log('DEEP LINK — URL:', page.url(), '| TITLE:', await page.title(), '| bar height:', await visSubs());

// 6) fold via second Practice tap (toggle)
await page.getByRole('button', { name: 'Practice', exact: true }).click();
await page.waitForTimeout(500);
console.log('TOGGLE FOLD — bar height:', await visSubs());

console.log('PAGE ERRORS:', errors.length ? errors.join(' ; ') : 'none');
await browser.close();
