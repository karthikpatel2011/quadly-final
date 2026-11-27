// Captures the signed-in dashboard: injects the session token, then
// screenshots Home at desktop width. Run from frontend/ so playwright resolves.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const token = process.argv[2] || process.env.QD_TOKEN;
const out = process.argv[3] || 'unslop/original.live.png';
const theme = process.argv[4] || 'dark';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: theme });
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate(([t, th]) => {
  localStorage.setItem('quadly:token', t);
  localStorage.setItem('quadly:email', 'unslop.audit.1763180000@t.dev');
  localStorage.setItem('quadly:theme', JSON.stringify(th));
}, [token, theme]);
const path = process.argv[5] || '/app';
await page.goto('http://localhost:5173' + path, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.screenshot({ path: out, fullPage: true });
console.log('saved', out);
await browser.close();
