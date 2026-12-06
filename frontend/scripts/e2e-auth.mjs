/* E2E for the auth page (the original dark card + quote panel):
   tabs, signup validation, register → onboarding, login → onboarding. */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

mkdirSync('../unslop', { recursive: true });
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const email = `authqa+${Date.now()}@quadly.test`;

// ---- signup tab (default) ----
await page.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1600);
await page.screenshot({ path: '../unslop/join-first-signup.png' });
console.log('H1:', await page.locator('.join-form-area h1').innerText());
console.log('TABS:', JSON.stringify(await page.locator('.join-seg button').allInnerTexts()));

// short password blocked
await page.fill('input[name="email"]', email);
await page.fill('input[name="password"]', 'abc');
await page.fill('input[name="confirm"]', 'abc');
await page.click('.join-btn');
await page.waitForTimeout(500);
console.log('WEAK-MSG:', await page.locator('.join-status').innerText().catch(() => 'none'));

// mismatch blocked
await page.fill('input[name="password"]', 'Str0ngPass');
await page.fill('input[name="confirm"]', 'Str0ngPas');
await page.click('.join-btn');
await page.waitForTimeout(500);
console.log('MISMATCH-MSG:', await page.locator('.join-status').innerText().catch(() => 'none'));

// valid → register → /onboarding
await page.fill('input[name="confirm"]', 'Str0ngPass');
await page.click('.join-btn');
await page.waitForURL('**/onboarding', { timeout: 8000 }).catch(() => {});
console.log('AFTER-SIGNUP:', page.url());

// ---- login tab ----
await page.goto('http://localhost:5173/join?mode=login', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1400);
await page.screenshot({ path: '../unslop/join-first-login.png' });
console.log('LOGIN-H1:', await page.locator('.join-form-area h1').innerText());
console.log('HAS-CONFIRM:', await page.locator('input[name="confirm"]').count());

await page.fill('input[name="email"]', email);
await page.fill('input[name="password"]', 'Str0ngPass');
await page.click('.join-btn');
await page.waitForTimeout(2500);
console.log('LOGIN-RESULT:', (await page.locator('.join-status').innerText().catch(() => 'none')).slice(0, 60), '|', page.url());

// ---- tab switch ----
await page.goto('http://localhost:5173/join?mode=signup', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
await page.getByRole('tab', { name: 'Log in' }).click();
await page.waitForTimeout(600);
console.log('SWITCHED-H1:', await page.locator('.join-form-area h1').innerText());

// ---- quote panel rotates (6s cadence) ----
const firstQuote = await page.locator('.join-quote__slide--in blockquote').innerText();
await page.waitForTimeout(6800);
const laterQuote = await page.locator('.join-quote__slide--in blockquote').innerText();
console.log('QUOTE-ROTATES:', firstQuote !== laterQuote);

// ---- mobile ----
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
mob.on('pageerror', (e) => errors.push('mob pageerror: ' + e.message));
await mob.goto('http://localhost:5173/join', { waitUntil: 'domcontentloaded' });
await mob.waitForTimeout(1500);
await mob.screenshot({ path: '../unslop/join-first-mobile.png', fullPage: true });

console.log('ERRORS:', errors.length ? errors.join(' || ').slice(0, 600) : 'none');
await browser.close();
