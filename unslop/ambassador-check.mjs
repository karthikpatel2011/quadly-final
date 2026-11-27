// Ambassador program audit — the quarterly program page with the sky shader.
// Checks the shader actually paints (pixel-average of the canvas inside a
// double-rAF), the strict hero text set, the no-icon "what you get" cards,
// test/duties/term structure, the dynamic cohort label, overflow at
// 360/768/1280, and one real end-to-end application submission.
// Run: node unslop/ambassador-check.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = 'http://localhost:5173';
const browser = await chromium.launch();
const errors = [];

for (const [width, height] of [[360, 800], [768, 900], [1280, 900]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${base}/ambassadors`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const sky = await page.evaluate(() => {
    const title = document.querySelector('.amb-sky__title')?.textContent;
    const role = document.querySelector('.amb-sky__role')?.textContent;
    const btn = document.querySelector('.amb-sky__apply')?.textContent;
    const navLinks = [...document.querySelectorAll('.amb-sky__link')].map((b) => b.textContent);
    const heroNodes = document.querySelectorAll('.amb-sky__center > *').length;
    return { title, role, btn, navLinks, heroNodes };
  });

  // Sample the WebGL canvas — sky blue means the shader linked and drew.
  const px = await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const c = document.querySelector('.cs__canvas');
            if (!c) return resolve({ fail: 'no canvas' });
            const t = document.createElement('canvas');
            t.width = 40;
            t.height = 40;
            const ctx = t.getContext('2d');
            ctx.drawImage(c, 0, 0, 40, 40);
            const d = ctx.getImageData(0, 0, 40, 40).data;
            let r = 0, g = 0, b = 0;
            for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
            const n = d.length / 4;
            resolve({ r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n), w: c.width, h: c.height });
          }),
        );
      }),
  );

  const structure = await page.evaluate(() => ({
    getCards: [...document.querySelectorAll('.amb-get__card .amb-get__title')].map((t) => t.textContent),
    getIconCount: document.querySelectorAll('.amb-get__card svg, .amb-get__card img').length,
    testSteps: [...document.querySelectorAll('.amb-test__step')].map((s) => ({
      title: s.querySelector('.amb-test__title')?.textContent,
      pass: s.querySelector('.amb-test__pass')?.textContent,
    })),
    doRows: document.querySelectorAll('.amb-do__row').length,
    termPhases: [...document.querySelectorAll('.amb-term__phase')].map((p) => p.querySelector('.amb-term__weeks')?.textContent),
    cohort: document.querySelector('.amb-cohort__text')?.textContent?.replace(/\s+/g, ' '),
    applyHeading: document.querySelector('#apply .amb-h2')?.textContent,
    form: Boolean(document.querySelector('.amb-form')),
  }));

  console.log(`\n=== ${width}px (overflow ${overflow}px) ===`);
  console.log('hero:', JSON.stringify(sky));
  console.log('canvas avg rgb:', JSON.stringify(px));
  console.log('get cards (icons must be 0):', structure.getCards, '| icons:', structure.getIconCount);
  console.log('test steps:', structure.testSteps.map((s) => `${s.title} → "${s.pass}"`).join(' | '));
  console.log('do rows:', structure.doRows, '| term:', structure.termPhases.join(', '));
  console.log('cohort:', structure.cohort, '| heading:', structure.applyHeading, '| form:', structure.form);

  await page.screenshot({ path: `unslop/ambassador-${width}.png`, fullPage: width === 1280 });
  await page.close();
}

// One real submission through the actual backend route.
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${base}/ambassadors`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.getElementById('apply').scrollIntoView());
const stamp = Date.now();
await page.fill('input[name="name"]', `QA Sky ${stamp % 100000}`);
await page.fill('input[name="email"]', `qa.amb.sky.${stamp}@quadly.dev`);
await page.fill('input[name="college"]', 'QA Sky College');
await page.click('.amb-year:nth-child(2)');
await page.fill('textarea[name="message"]', 'QA: verifying the quarterly ambassador application end to end, nothing more.');
await page.check('#amb-consent-privacy');
await page.click('.amb-submit');
await page.waitForTimeout(1500);
const result = await page.evaluate(() => ({
  success: document.querySelector('.amb-success__title')?.textContent,
  id: document.querySelector('.amb-success__id')?.textContent,
}));
console.log('\n=== live application submit ===');
console.log('result:', JSON.stringify(result));
await page.screenshot({ path: 'unslop/ambassador-applied.png' });
await page.close();

await browser.close();
console.log('page errors:', errors.length ? errors : 'none');
console.log('DONE');
