// Walk the first-day WIZARD end to end and verify each rule: one step at a
// time, pre-filled interview, animated transition, no scrolling.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => {
  localStorage.setItem('quadly:token', '3717075f-3519-4cc7-9b51-c31e49c860e4');
  localStorage.setItem('quadly:theme', JSON.stringify('dark'));
});
await page.goto('http://localhost:5173/app/practice', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const fits = () => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);

// Step 1 — only the interview should be visible, pre-filled
const s1 = await page.evaluate(() => ({
  honest: document.querySelector('.qd-job-honest')?.textContent?.slice(0, 60),
  fields: document.querySelectorAll('.qd-job-input').length,
  prefills: [...document.querySelectorAll('.qd-job-input')].map((i) => i.value),
  repoVisible: Boolean(document.querySelector('.qd-job-cmd')),
  railCurrent: document.querySelector('.qd-job-raillabel.is-current')?.textContent,
}));
console.log('step 1:', JSON.stringify(s1, null, 1));
console.log('fits viewport:', await fits());
await page.screenshot({ path: 'unslop/job-step1.png', fullPage: false });

// Add language + built (the two prefill blanks), then send
await page.fill('.qd-job-field:nth-child(1) .qd-job-input', 'Python');
await page.fill('.qd-job-field:nth-child(3) .qd-job-input', 'A timetable scraper');
await page.click('.qd-job-form .qd-job-go');
await page.waitForTimeout(1400);

// Step 2 — repo commands appear, interview gone
const s2 = await page.evaluate(() => ({
  cmdBlocks: document.querySelectorAll('.qd-job-cmd').length,
  cloneCmd: [...document.querySelectorAll('.qd-job-cmd pre')].pop()?.textContent,
  interviewGone: !document.querySelector('.qd-job-form'),
  railCurrent: document.querySelector('.qd-job-raillabel.is-current')?.textContent,
  railDone: document.querySelector('.qd-job-raildot.is-done')?.textContent,
}));
console.log('step 2:', JSON.stringify(s2, null, 1));
await page.screenshot({ path: 'unslop/job-step2.png', fullPage: false });

await page.click('.qd-job-go');
await page.waitForTimeout(1400);
const s3 = await page.evaluate(() => ({
  title: document.querySelector('.qd-job-stage h3')?.textContent,
  rules: document.querySelectorAll('.qd-job-rules li').length,
  railCurrent: document.querySelector('.qd-job-raillabel.is-current')?.textContent,
}));
console.log('step 3:', JSON.stringify(s3, null, 1));
await page.screenshot({ path: 'unslop/job-step3.png', fullPage: false });

await page.click('.qd-job-go');
await page.waitForTimeout(1400);
const s4 = await page.evaluate(() => ({
  title: document.querySelector('.qd-job-stage h3')?.textContent,
  railCurrent: document.querySelector('.qd-job-raillabel.is-current')?.textContent,
}));
console.log('step 4:', JSON.stringify(s4, null, 1));
await page.screenshot({ path: 'unslop/job-step4.png', fullPage: false });

await page.click('.qd-job-go');
await page.waitForTimeout(1600);
const done = await page.evaluate(() => ({
  title: document.querySelector('.qd-job-top .qd-h2')?.textContent,
  idcard: Boolean(document.querySelector('.qd-job-idcard')),
  cardBg: document.querySelector('.qd-job-idcard') ? getComputedStyle(document.querySelector('.qd-job-idcard')).backgroundColor : null,
  empId: document.querySelector('.qd-job-idmeta')?.textContent,
  tickets: document.querySelectorAll('.qd-job-ticket').length,
  railDots: document.querySelectorAll('.qd-job-raildot.is-done').length,
}));
console.log('done:', JSON.stringify(done, null, 1));
console.log('fits viewport:', await fits());
await page.screenshot({ path: 'unslop/job-done.png', fullPage: false });

// Raise a ticket, re-check fit
const open = await page.evaluate(() => Boolean(document.querySelector('.qd-job-ticket .qd-job-go')));
if (open) {
  await page.click('.qd-job-ticket .qd-job-go');
  await page.waitForTimeout(1400);
  const raised = await page.evaluate(() => ({
    raised: document.querySelector('.qd-job-raised')?.textContent,
  }));
  console.log('ticket:', JSON.stringify(raised));
  console.log('fits viewport after ticket:', await fits());
}
await browser.close();
console.log('saved: job-step1..4, job-done');
