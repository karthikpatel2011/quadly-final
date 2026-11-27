// Profile layout probe — login, open /app/profile at 360 and 1280, and list
// every element that escapes the viewport or its card (the off-screen text
// the user flagged). Run: node unslop/profile-probe.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = 'http://localhost:5173';
const EMAIL = process.env.QA_EMAIL || 'qa.homev2.1795495654632@quadly.dev';
const PASSWORD = process.env.QA_PASSWORD || 'quadly123';

const login = await fetch(`${base}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const loginBody = await login.json().catch(() => ({}));
if (!login.ok || !loginBody.token) {
  console.error('login failed:', login.status, JSON.stringify(loginBody).slice(0, 200));
  process.exit(1);
}
const token = loginBody.token;
console.log('logged in as', EMAIL);

const browser = await chromium.launch();
for (const [w, h] of [[360, 800], [1280, 900]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(`${base}/join`, { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => {
    localStorage.setItem('quadly:token', t);
    localStorage.setItem('quadly:email', 'qa@quadly.dev');
  }, token);
  await page.goto(`${base}/app/profile`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const r = await page.evaluate(() => {
    const vw = window.innerWidth;
    const out = { vw, overflowX: document.documentElement.scrollWidth - vw, offenders: [] };
    for (const el of document.querySelectorAll('.pf *')) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 && b.height === 0) continue;
      if (b.right > vw + 1 || b.left < -1) {
        out.offenders.push({
          cls: String(el.className).slice(0, 60),
          tag: el.tagName,
          text: (el.textContent || '').trim().slice(0, 60),
          left: Math.round(b.left),
          right: Math.round(b.right),
        });
      }
    }
    // also: is the idcard horizontally centered within .pf?
    const pf = document.querySelector('.pf')?.getBoundingClientRect();
    const card = document.querySelector('.pf-idcard')?.getBoundingClientRect();
    if (pf && card) {
      out.idcard = {
        pfLeft: Math.round(pf.left), pfRight: Math.round(pf.right),
        cardLeft: Math.round(card.left), cardRight: Math.round(card.right),
      };
    }
    return out;
  });
  console.log(`\n=== ${w}px — overflowX ${r.overflowX}px ===`);
  if (r.idcard) console.log('idcard vs container:', JSON.stringify(r.idcard));
  r.offenders.slice(0, 12).forEach((o) => console.log('  off-screen:', JSON.stringify(o)));
  if (!r.offenders.length) console.log('  no off-screen elements');
  await page.screenshot({ path: `unslop/profile-probe-${w}.png`, fullPage: w === 360 });
  await page.close();
}
await browser.close();
console.log('DONE');
