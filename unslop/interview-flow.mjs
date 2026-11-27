// Walk the rebuilt interview experience: dashboard → setup (Starting →
// Selection → Company → Documents → Final check) → the room with its stage
// rail (Starting → Selection → Technical round → Wrap-up) → end → report.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => {
  localStorage.setItem('quadly:token', '3717075f-3519-4cc7-9b51-c31e49c860e4');
  localStorage.setItem('quadly:theme', JSON.stringify('dark'));
});

// 1 — the dashboard cards
await page.goto('http://localhost:5173/app/interviews', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const cards = await page.evaluate(() => [...document.querySelectorAll('.qd-ivs-card')].map((c) => c.querySelector('.qd-ivs-cardtxt b')?.textContent));
console.log('dashboard cards:', JSON.stringify(cards));
await page.click('.qd-ivs-card--featured');
await page.waitForTimeout(900);

// 2 — setup: Starting interview
const s0 = await page.evaluate(() => ({
  title: document.querySelector('.qd-iv-boardhead .qd-h2')?.textContent,
  flowsteps: [...document.querySelectorAll('.qd-flowsteps b')].map((b) => b.textContent),
  beginBtn: Boolean(document.querySelector('.qd-act__actions .qd-btn--primary')),
}));
console.log('setup step 1:', JSON.stringify(s0));
await page.screenshot({ path: 'unslop/iv-setup-start.png', fullPage: false });
await page.click('.qd-act__actions .qd-btn--primary');
await page.waitForTimeout(400);

// 3 — Selection: round cards
const s1 = await page.evaluate(() => ({
  title: document.querySelector('.qd-iv-boardhead .qd-h2')?.textContent,
  rounds: [...document.querySelectorAll('.qd-roundcard')].map((c) => ({ label: c.querySelector('b')?.textContent, on: c.className.includes('is-on') })),
  chipLabels: [...document.querySelectorAll('.qd-setup-step')].length,
}));
console.log('setup step 2:', JSON.stringify(s1, null, 1));
await page.screenshot({ path: 'unslop/iv-setup-selection.png', fullPage: false });
await page.click('.qd-act__actions .qd-btn--primary');
await page.waitForTimeout(400);

// 4 — Company
await page.fill('.qd-iv-input >> nth=0', 'Zoho');
await page.fill('.qd-iv-input >> nth=1', 'Backend Developer');
await page.click('.qd-act__actions .qd-btn--primary');
await page.waitForTimeout(400);

// 5 — Documents (skip) → Final check
const s3 = await page.evaluate(() => ({
  title: document.querySelector('.qd-iv-boardhead .qd-h2')?.textContent,
  uploader: Boolean(document.querySelector('.qd-uploader')),
  resumeUploader: [...document.querySelectorAll('.qd-uploader')].length,
}));
console.log('documents step:', JSON.stringify(s3));
await page.click('.qd-act__actions .qd-btn--ghost >> nth=-1');
await page.waitForTimeout(400);
const s4 = await page.evaluate(() => ({
  title: document.querySelector('.qd-iv-boardhead .qd-h2')?.textContent,
  summary: [...document.querySelectorAll('.qd-iv-summary b')].map((b) => b.textContent),
}));
console.log('final check:', JSON.stringify(s4, null, 1));
await page.click('.qd-act__actions .qd-btn--primary');
await page.waitForTimeout(2500);

// 6 — the room
const say = async (text) => {
  await page.fill('.qd-room-input', text);
  await page.click('.qd-room-typed .qd-btn--primary');
  await page.waitForTimeout(700);
};
const railState = () => page.evaluate(() => ({
  current: document.querySelector('.qd-room-railitem.is-current .qd-room-raillabel')?.textContent || null,
  dots: document.querySelectorAll('.qd-room-raildot.is-done').length,
  stageChip: document.querySelector('.qd-room-stagechip')?.textContent || null,
  caption: document.querySelector('.qd-room-captions')?.textContent?.slice(0, 60),
}));

const room1 = await railState();
console.log('room opens:', JSON.stringify(room1));
await say('Yes, I can hear you clearly. English is fine, let us start.');
console.log('after intro-check:', JSON.stringify(await railState()));

const answers = [
  'I am Karthik, a final year CSE student who builds small web tools for my class and I want a backend role.',
  'I want to join Zoho specifically because your products serve real small businesses, not just big tech.',
  'You should select me because I ship working software every single week and I can prove it with my projects.',
  'I built a placement tracker with Node.js that fifty students use weekly to plan their prep.',
  'In my Node.js work the weekly cron had a race condition that I fixed with a proper lock.',
  'OOP means bundling data with behaviour together, and I used classes for my scraper layer to keep it testable.',
  'An array is contiguous memory while a linked list is chained nodes; lists win for inserts, arrays for reads.',
  'A SQL JOIN combines rows across tables on a key; I needed one for students and their weekly scores.',
  'Yes — what does the backend team here actually work on day to day?',
];
for (const a of answers) {
  await say(a);
  const st = await railState();
  console.log('[' + st.stageChip + '] rail current=' + st.current + ' done=' + st.dots);
  if (st.current === 'Wrap-up') break;
}
await page.screenshot({ path: 'unslop/iv-room-rail.png', fullPage: false });

// 7 — end → report
await page.click('.qd-room-end');
await page.waitForTimeout(300);
await page.click('.qd-room-confirm .qd-room-end');
await page.waitForTimeout(2500);
const report = await page.evaluate(() => ({
  path: window.location.pathname,
  title: document.querySelector('h2')?.textContent || null,
}));
console.log('after end:', JSON.stringify(report));
await browser.close();
console.log('saved: iv-setup-start, iv-setup-selection, iv-room-rail');
