// Five-item audit: plan score/length/dates, Saturday puzzle rotation, the
// research flow end to end (complete → profile), and a fresh 30-day signup.
// Run: node unslop/five-check.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = 'http://localhost:5173';
const api = `${base}/api`;
const stamp = Date.now();
const post = (url, token, body) => fetch(api + url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  body: JSON.stringify(body || {}),
});
const get = (url, token) => fetch(api + url, { headers: { Authorization: `Bearer ${token}` } });

// --- login the QA user -------------------------------------------------
const login = await (await post('/auth/login', null, { email: 'qa.homev2.1795495654632@quadly.dev', password: 'quadly123' })).json();
const token = login.token;
console.log('QA login ok:', Boolean(token));

// --- 1. plan meta: score, dates, this week ------------------------------
const home = await (await get('/home', token)).json();
const plan = home.today?.data?.plan;
console.log('\n[1] plan meta:', JSON.stringify({
  totalDays: plan?.totalDays,
  dayNumber: plan?.dayNumber,
  weekNumber: plan?.weekNumber,
  weeksTotal: plan?.weeksTotal,
  startedAt: plan?.startedAt,
  endsAt: plan?.endsAt,
  score: plan?.score,
  scoreDone: plan?.scoreDone,
  scoreTotal: plan?.scoreTotal,
  thisWeek: plan?.thisWeek,
}));
const expectEnds = new Date(new Date(plan.startedAt).getTime() + (plan.totalDays - 1) * 864e5).toISOString().slice(0, 10);
console.log('    endsAt matches length:', plan.endsAt === expectEnds, `(expected ${expectEnds})`);

// --- 2. puzzle: Saturday rotation ---------------------------------------
const pulse = home.pulse?.data;
const nextDow = pulse?.nextDrop ? new Date(pulse.nextDrop).getUTCDay() : -1;
const dayMs = Date.parse(`${home.date}T00:00:00Z`);
const anchor = Date.parse('2026-11-21T00:00:00Z');
const expectWeeks = Math.max(0, Math.floor((dayMs - anchor) / (7 * 864e5)));
console.log('\n[2] puzzle:', JSON.stringify({
  puzzleNo: pulse?.puzzleNo, headline: pulse?.headline?.slice(0, 40), nextDrop: pulse?.nextDrop,
}));
console.log('    nextDrop is a Saturday (6):', nextDow === 6, '| puzzleNo matches weekly index:', pulse?.puzzleNo === expectWeeks + 1);

// --- fresh 30-day signup -------------------------------------------------
const email = `qa.p30.${stamp}@quadly.dev`;
const reg = await (await post('/auth/register', null, { email, password: 'quadly123', confirm: 'quadly123' })).json();
const t30 = reg.token;
const ob = await post('/onboarding', t30, {
  name: 'QA Thirty', college: 'QA College', track: 'Software Development', role: 'SDE Intern',
  year: '3rd year', dailyTime: '30 minutes a day', planDays: 30,
  selfRating: 'Beginner', targetDate: new Date(Date.now() + 45 * 864e5).toISOString().slice(0, 10),
});
const obBody = await ob.json();
console.log('\n[4] 30-day signup:', ob.status, '| preview totalDays:', obBody.plan?.totalDays);
const d30 = await (await get('/dashboard', t30)).json();
console.log('    plan:', JSON.stringify({
  totalDays: d30.plan?.totalDays, dayNumber: d30.plan?.dayNumber, weeksTotal: d30.plan?.weeksTotal,
  startedAt: d30.plan?.startedAt, endsAt: d30.plan?.endsAt, score: d30.plan?.score,
  thisWeek: d30.plan?.thisWeek,
}));
console.log('    endsAt is start+29d:', d30.plan.endsAt === new Date(new Date(d30.plan.startedAt).getTime() + 29 * 864e5).toISOString().slice(0, 10));

// --- screenshots: home with research card + ring, profile ----------------
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${base}/join`, { waitUntil: 'domcontentloaded' });
await page.evaluate((t) => {
  localStorage.setItem('quadly:token', t);
  localStorage.setItem('quadly:email', 'qa@quadly.dev');
}, token);
await page.goto(`${base}/app`, { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
const ui = await page.evaluate(() => ({
  ringPct: document.querySelector('.qs-ring__core b')?.textContent,
  ringCaption: document.querySelector('.qs-ring__caption')?.textContent,
  ringDates: document.querySelector('.qs-ring__dates')?.textContent,
  planBare: document.querySelector('.qs-planbare__day')?.textContent,
  managerMeta: document.querySelector('[aria-label="From your manager"] .qs-card__meta')?.textContent,
  pulseNo: document.querySelector('.qs-pulsecard__date')?.textContent,
}));
console.log('\n[5] home UI:', JSON.stringify(ui, null, 1));
await page.screenshot({ path: 'unslop/home-plan-score-research.png', fullPage: true });

// profile: research section + centering
await page.goto(`${base}/app/profile`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const pf = await page.evaluate(() => {
  const vw = window.innerWidth;
  const card = document.querySelector('.pf-idcard')?.getBoundingClientRect();
  const pfBox = document.querySelector('.pf')?.getBoundingClientRect();
  const center = pfBox ? Math.abs((pfBox.left + pfBox.right) / 2 - (200 + (vw - 200) / 2)) : null;
  return {
    idcardCenteredWithinMain: center !== null ? center < 4 : null,
    offscreen: [...document.querySelectorAll('.pf *')].filter((el) => {
      const b = el.getBoundingClientRect();
      return (b.width || b.height) && (b.right > vw + 1 || b.left < -1);
    }).length,
  };
});
console.log('\n[6] profile:', JSON.stringify(pf, null, 1));
await page.screenshot({ path: 'unslop/profile-research.png', fullPage: true });
await page.close();

// onboarding length step renders (fresh page, the 30-day account's draft is done; just check the step exists in code path via a new session)
const page2 = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page2.goto(`${base}/onboarding`, { waitUntil: 'networkidle' });
await page2.evaluate(() => {
  try { localStorage.removeItem('quadly:onboardingDraft'); } catch { /* ignore */ }
});
await page2.reload({ waitUntil: 'networkidle' });
// walk: welcome → name → college → track → role → year → daily → length
await page2.getByRole('button', { name: /Let.s go/ }).click();
await page2.waitForTimeout(450);
await page2.fill('input[aria-label="Your name"]', 'QA Length');
await page2.getByRole('button', { name: 'Continue' }).click();
await page2.waitForTimeout(450);
await page2.fill('input[aria-label="Your college"]', 'QA College Two');
await page2.getByRole('button', { name: 'Continue' }).click();
// Each step transition blocks re-navigation for ~380ms (the leave
// animation); wait it out before every tap or the tap is a silent no-op.
await page2.waitForTimeout(450);
await page2.getByRole('radio', { name: /Software Engineering/ }).click();
await page2.waitForTimeout(450);
// The role step is a form: chips only select; Continue submits the step.
await page2.getByRole('radio', { name: /Frontend developer/ }).click();
await page2.getByRole('button', { name: 'Continue' }).click();
await page2.waitForTimeout(450);
await page2.getByRole('radio', { name: /3rd year/ }).click();
await page2.waitForTimeout(450);
await page2.getByRole('radio', { name: /30 minutes/ }).click();
await page2.waitForTimeout(450);
const lengthStep = await page2.evaluate(() => ({
  question: document.querySelector('.ob-question')?.textContent,
  chips: [...document.querySelectorAll('.ob-chip')].map((c) => c.textContent.trim()),
  count: document.querySelector('.ob-count')?.textContent || null,
}));
console.log('\n[7] length step:', JSON.stringify(lengthStep, null, 1));
await page2.screenshot({ path: 'unslop/onboarding-length.png' });
await page2.close();

await browser.close();
console.log('DONE');
