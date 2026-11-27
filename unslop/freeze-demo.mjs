// Freeze-state demo: a fresh account (no completed work today) shows the
// frost "Freeze today" button; after POST /api/dashboard/freeze it shows the
// "Frozen today — streak safe" chip. Also probes that Base Web's provider
// paints no background of its own.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = 'http://localhost:5173/api';
const email = `qa.freeze.${Date.now()}@quadly.dev`;

const reg = await (await fetch(`${base}/auth/register`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'quadly123', confirm: 'quadly123' }),
})).json();
await fetch(`${base}/onboarding`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` },
  body: JSON.stringify({
    name: 'Priya', college: 'VNR VJIET', track: 'AI & ML', role: 'AI/ML engineer',
    year: '3rd year', dailyTime: '45 minutes a day', practiceTime: 'Morning',
    selfRating: 'Know the basics', targetDate: '2027-05-01',
  }),
});
console.log('fresh account:', email);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate((t) => localStorage.setItem('quadly:token', t), reg.token);
await page.goto('http://localhost:5173/app', { waitUntil: 'networkidle' });
await page.waitForTimeout(2200);

const before = await page.evaluate(() => ({
  freezeButton: Boolean(document.querySelector('.hm-pc button')),
  providerBg: getComputedStyle(document.querySelector('main.qd-h').parentElement).backgroundColor,
  providerFont: getComputedStyle(document.querySelector('main.qd-h').parentElement).fontFamily.slice(0, 40),
}));
console.log('before freeze:', JSON.stringify(before));
await page.screenshot({ path: 'unslop/home-1280-freeze-button.png', fullPage: true });

const fr = await fetch(`${base}/dashboard/freeze`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${reg.token}` },
});
console.log('freeze call:', fr.status, JSON.stringify(await fr.json()));

await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2200);
const after = await page.evaluate(() => ({
  frozenChip: document.querySelector('.hm-freeze--on')?.textContent || null,
  heatToday: document.querySelector('.hm-heat__cell.is-today') ? true : false,
}));
console.log('after freeze:', JSON.stringify(after));
await page.screenshot({ path: 'unslop/home-1280-frozen.png', fullPage: true });
await browser.close();
