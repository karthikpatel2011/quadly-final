// First-day wizard walk — fresh account through interview → repo → VS Code →
// ID card → hero Continue → the morning beat → finish → raised.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = 'http://localhost:5173';
const api = 'http://localhost:4000/api';
const stamp = Date.now();
const email = `qa.walk.${stamp}@quadly.dev`;

const reg = await (await fetch(`${api}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'quadly123', confirm: 'quadly123' }) })).json();
const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` };
await fetch(`${api}/onboarding`, { method: 'POST', headers: H, body: JSON.stringify({ name: 'Niki Rao', college: 'QA College', track: 'Software Engineering', role: 'Frontend developer', year: '3rd year', dailyTime: '30 minutes a day', planDays: 90, selfRating: 'Just starting' }) });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
await page.goto(`${base}/join`, { waitUntil: 'domcontentloaded' });
await page.evaluate((t) => { localStorage.setItem('quadly:token', t); localStorage.setItem('quadly:email', 'qa@quadly.dev'); }, reg.token);
await page.goto(`${base}/app/practice`, { waitUntil: 'networkidle' });
const waitStep = (ms = 900) => page.waitForTimeout(ms);

// interview — the inputs are named by their wrapping labels, so fill by order
const answers = ['JavaScript', 'basics of HTML/CSS', 'a static portfolio page', '30 minutes a day', 'interview confidence'];
const inputs = page.locator('.qd-job-field input');
for (let i = 0; i < answers.length; i++) await inputs.nth(i).fill(answers[i]);
await page.getByRole('button', { name: 'Send it to the manager' }).click();
await waitStep();
await page.getByRole('button', { name: 'I have cloned it' }).click();
await waitStep();
await page.getByRole('button', { name: 'I have installed VS Code' }).click();
await waitStep();
await page.getByRole('button', { name: 'Take my ID card' }).click();
await waitStep();
const hero = await page.evaluate(() => ({
  heading: document.querySelector('.qd-h2')?.textContent,
  card: Boolean(document.querySelector('.qd-job-idcard--hero')),
  cta: document.querySelector('.qd-job-continue')?.textContent,
  rail: [...document.querySelectorAll('.qd-job-raillabel')].map((l) => l.textContent),
}));
console.log('hero:', JSON.stringify(hero));
await page.screenshot({ path: 'unslop/firstday-hero.png' });

await page.getByRole('button', { name: 'Continue' }).click();
await waitStep(1400);
const morning = await page.evaluate(() => ({
  heading: document.querySelector('.qd-h2')?.textContent,
  from: document.querySelector('.qd-job-morning__from')?.textContent,
  msg: document.querySelector('.qd-job-morning__msg')?.textContent?.slice(0, 110),
  ticket: document.querySelector('.qd-job-ticket__title')?.textContent,
  mins: document.querySelector('.qd-job-ticket__mins')?.textContent,
  cta: document.querySelector('.qd-job-go')?.textContent,
}));
console.log('morning:', JSON.stringify(morning, null, 1));
await page.screenshot({ path: 'unslop/firstday-morning.png' });

await page.getByRole('button', { name: 'Finish and raise the ticket' }).click();
await page.waitForTimeout(1500);
const raised = await page.evaluate(() => ({
  raisedLine: document.querySelector('.qd-job-ticket__raised')?.textContent,
  cta: document.querySelector('.qd-job-continue')?.textContent,
}));
console.log('raised:', JSON.stringify(raised));
await page.screenshot({ path: 'unslop/firstday-raised.png' });

await page.getByRole('button', { name: 'Open my Home' }).click();
await page.waitForTimeout(1500);
console.log('landed on:', page.url());

// revisit → Day one complete screen
await page.goto(`${base}/app/practice`, { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
const revisit = await page.evaluate(() => ({
  heading: document.querySelector('.qd-h2')?.textContent,
  body: document.querySelector('.qd-job-cardstep .qm-dim')?.textContent?.slice(0, 80),
}));
console.log('revisit:', JSON.stringify(revisit));

await browser.close();
console.log('DONE');
