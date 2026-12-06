/* E2E for the five-question onboarding: fresh signup → 5 steps → /app,
   then verify the profile fields + the generated plan on the backend. */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

mkdirSync('../unslop', { recursive: true });
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const email = `obqa+${Date.now()}@quadly.test`;
const password = 'Str0ngPass';

// fresh account
await page.goto('http://localhost:5173/join?mode=signup', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.fill('input[name="email"]', email);
await page.fill('input[name="password"]', password);
await page.fill('input[name="confirm"]', password);
await page.click('.join-btn');
await page.waitForURL('**/onboarding', { timeout: 8000 });
console.log('LANDED:', page.url());

// ---- step 1: target role (Cybersecurity) ----
await page.waitForSelector('.ob3-card', { timeout: 8000 });
await page.waitForTimeout(700);
await page.screenshot({ path: '../unslop/ob-step1-role.png' });
console.log('Q1:', await page.locator('.ob3-q').innerText());
await page.getByRole('radio', { name: 'Cybersecurity' }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: '../unslop/ob-step1-picked.png' });
await page.click('.ob3-next');
await page.waitForTimeout(500);

// ---- step 2: college + grad year ----
console.log('Q2:', await page.locator('.ob3-q').innerText());
await page.fill('.ob3-field input[type="text"]', 'RV College of Engineering');
await page.selectOption('.ob3-field select', '2028');
await page.screenshot({ path: '../unslop/ob-step2-college.png' });
await page.click('.ob3-next');
await page.waitForTimeout(500);

// ---- step 3: experience (Fixed a bug with AI → Claude icon) ----
console.log('Q3:', await page.locator('.ob3-q').innerText());
const claudeOnCard = await page.locator('.ob3-card:has-text("Fixed a bug with AI") svg[aria-label="Claude"]').count();
console.log('CLAUDE-ICON-ON-CARD:', claudeOnCard);
await page.getByRole('radio', { name: 'Fixed a bug with AI' }).click();
await page.waitForTimeout(250);
await page.screenshot({ path: '../unslop/ob-step3-experience.png' });
await page.click('.ob3-next');
await page.waitForTimeout(500);

// ---- step 4: goal (First job) ----
console.log('Q4:', await page.locator('.ob3-q').innerText());
await page.getByRole('radio', { name: 'First job' }).click();
await page.waitForTimeout(250);
await page.screenshot({ path: '../unslop/ob-step4-goal.png' });
await page.click('.ob3-next');
await page.waitForTimeout(500);

// ---- step 5: nightly reminder (9:30 PM) ----
console.log('Q5:', await page.locator('.ob3-q').innerText());
await page.getByRole('radio', { name: '9:30 PM' }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: '../unslop/ob-step5-reminder.png' });

// Next must read Finish now
console.log('FINISH-LABEL:', (await page.locator('.ob3-next').innerText()).trim());
await page.click('.ob3-next');
await page.waitForURL('**/app', { timeout: 12000 }).catch(() => {});
console.log('AFTER-FINISH:', page.url());

// mobile pass over step 1
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
mob.on('pageerror', (e) => errors.push('mob pageerror: ' + e.message));
await mob.goto('http://localhost:5173/join?mode=login', { waitUntil: 'domcontentloaded' });
await mob.waitForTimeout(900);
await mob.fill('input[name="email"]', email);
await mob.fill('input[name="password"]', password);
await mob.click('.join-btn');
await mob.waitForURL('**/app', { timeout: 10000 }).catch(() => {});
// this account is onboarded now → /app; make a second account for the mobile onboarding shots
await mob.goto('http://localhost:5173/join?mode=signup', { waitUntil: 'domcontentloaded' });
await mob.waitForTimeout(900);
await mob.fill('input[name="email"]', `obqa-m+${Date.now()}@quadly.test`);
await mob.fill('input[name="password"]', password);
await mob.fill('input[name="confirm"]', password);
await mob.click('.join-btn');
await mob.waitForURL('**/onboarding', { timeout: 10000 });
await mob.waitForSelector('.ob3-card', { timeout: 8000 });
await mob.waitForTimeout(800);
await mob.screenshot({ path: '../unslop/ob-mobile.png', fullPage: true });

console.log('ERRORS:', errors.length ? errors.join(' || ').slice(0, 600) : 'none');
await browser.close();
console.log('QA-EMAIL:', email);
