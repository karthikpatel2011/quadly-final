// Landing audit — serves against the built site (vite preview) and checks the
// page at the three required widths: horizontal overflow, every link href,
// and full-page screenshots saved next to this script. Run from anywhere:
//   node unslop/landing-audit.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = process.env.AUDIT_BASE || 'http://localhost:4173';
const viewports = [
  [360, 800],
  [768, 900],
  [1280, 900],
];
const KNOWN_ROUTES = [
  '/', '/join', '/onboarding', '/app', '/admin', '/privacy', '/terms',
  '/ambassadors', '/careers', '/features', '/squads', '/contact',
];

const browser = await chromium.launch();
for (const [width, height] of viewports) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500); // let the GSAP entrance finish

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  const links = await page.evaluate(() =>
    [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))]
  );
  const unknown = links.filter((h) => !KNOWN_ROUTES.includes(h) && !h.startsWith('#'));

  console.log(
    `${width}px  overflow=${overflow > 0 ? overflow + 'px ⚠' : 'none ✓'}  ` +
    `links=${links.length}  unknown=${unknown.join(', ') || 'none ✓'}`
  );
  await page.screenshot({ path: `unslop/landing-${width}.png`, fullPage: true });
  await page.close();
}
await browser.close();
console.log('screenshots saved: unslop/landing-360.png, landing-768.png, landing-1280.png');
