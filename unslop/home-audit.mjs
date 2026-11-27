// Dashboard Home audit — injects the QA session, loads /app at the three
// required widths (plus light theme at desktop), checks for horizontal
// overflow, and saves full-page screenshots. Run: node unslop/home-audit.mjs <token>
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const token = process.argv[2];
if (!token) {
  console.error('usage: node unslop/home-audit.mjs <session-token>');
  process.exit(1);
}

const base = 'http://localhost:5173';
const runs = [
  [360, 800, 'dark'],
  [768, 900, 'dark'],
  [1280, 900, 'dark'],
  [1280, 900, 'light'],
];

const browser = await chromium.launch();
for (const [width, height, theme] of runs) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${base}/join`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(([t, th]) => {
    localStorage.setItem('quadly:token', t);
    localStorage.setItem('quadly:email', 'qa@quadly.dev');
    localStorage.setItem('quadly:theme', JSON.stringify(th));
  }, [token, theme]);
  await page.goto(`${base}/app`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500); // let the GSAP entrance finish

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  const probe = await page.evaluate(() => ({
    sections: [...document.querySelectorAll('.qs-card__title'), ...document.querySelectorAll('.qs-mkpi__label')].map((el) => el.textContent),
    missions: document.querySelectorAll('.qs-zoneA .qs-rows li').length,
    journeyDots: document.querySelectorAll('.qs-heat__grid .qs-heat__cell').length,
    streak: document.querySelector('.qs-streak__num')?.textContent ?? null,
    ticks: document.querySelectorAll('.qs-mkpi__value').length,
    heroPhoto: Boolean(document.querySelector('.qs-greet__photo')),
    cards: document.querySelectorAll('.qs-card, .qs-hero__card').length,
    barLabel: document.querySelector('.qs-greet__date')?.textContent ?? null,
    railActive: document.querySelector('.qd-rail__item.is-on')?.textContent ?? null,
    weekBars: document.querySelectorAll('.qs-week__bar').length,
    pulse: Boolean(document.querySelector('.qs-pulsecard__card')),
    feat: document.querySelectorAll('.qs-pulsecard__opt').length,
    faces: document.querySelectorAll('.qs-squad__face').length,
    coloredIcons: document.querySelectorAll('.qs-row__ic--learn, .qs-row__ic--interview, .qs-row__ic--network, .qs-row__ic--ship, .qs-row__ic--apply').length,
  }));
  console.log(
    `${width}px ${theme.padEnd(5)} overflow=${overflow > 0 ? overflow + 'px ⚠' : 'none ✓'}  ` +
    `cards=${probe.cards} rows=${probe.missions} weekBars=${probe.weekBars} heatCells=${probe.journeyDots} ` +
    `ticks=${probe.ticks} photo=${probe.heroPhoto ? '✓' : '✗'} streak=${probe.streak} rail="[${probe.railActive}]"  ` +
    `pulse=${probe.pulse ? '✓' : '✗'} feat=${probe.feat ? '✓' : '✗'} faces=${probe.faces} coloredIcons=${probe.coloredIcons}  ` +
    `sections=[${probe.sections.join(', ')}]`
  );
  await page.screenshot({ path: `unslop/home-${width}-${theme}.png`, fullPage: true });
  await page.close();
}
await browser.close();
console.log('screenshots: unslop/home-{360,768,1280}-dark.png, home-1280-light.png');
