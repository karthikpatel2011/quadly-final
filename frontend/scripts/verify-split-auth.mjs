/* Verify the split auth page: signup (rules + register), login, mobile. */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

mkdirSync('../unslop', { recursive: true });
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

// ---- signup mode ----
await page.goto('http://localhost:5173/join?mode=signup', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1600);
await page.screenshot({ path: '../unslop/join-split-signup.png' });

const rulesText = await page.locator('.jrules__item').allInnerTexts();
console.log('RULES:', JSON.stringify(rulesText));

// weak password → rules stay red, submit blocked with message
await page.fill('input[name="email"]', 'splitqa+' + Date.now() + '@quadly.test');
await page.fill('input[name="password"]', 'abc');
await page.waitForTimeout(200);
const okCount = await page.locator('.jrules__item.is-ok').count();
console.log('OK-RULES-WEAK:', okCount);
await page.fill('input[name="confirm"]', 'abc');
await page.click('.jcta');
await page.waitForTimeout(600);
console.log('WEAK-MSG:', await page.locator('.jmsg').innerText().catch(() => 'none'));

// strong password → all green; mismatched confirm → error
await page.fill('input[name="password"]', 'Str0ngPass');
await page.fill('input[name="confirm"]', 'Str0ngPas');
await page.waitForTimeout(200);
console.log('OK-RULES-STRONG:', await page.locator('.jrules__item.is-ok').count());
await page.click('.jcta');
await page.waitForTimeout(500);
console.log('MISMATCH-MSG:', await page.locator('.jmsg').innerText().catch(() => 'none'));
await page.screenshot({ path: '../unslop/join-split-rules.png' });

// matching confirm → register succeeds → lands on /onboarding
await page.fill('input[name="confirm"]', 'Str0ngPass');
await page.click('.jcta');
await page.waitForURL('**/onboarding', { timeout: 8000 }).catch(() => {});
console.log('AFTER-SIGNUP:', page.url());

// ---- login mode ----
await page.goto('http://localhost:5173/join?mode=login', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1400);
await page.screenshot({ path: '../unslop/join-split-login.png' });
console.log('LOGIN-TITLE:', await page.locator('.jtitle').innerText());
console.log('HAS-RULES:', await page.locator('.jrules').count());
console.log('HAS-CONFIRM:', await page.locator('input[name="confirm"]').count());

// real login with the account created above
await page.fill('input[name="email"]', await page.inputValue('input[name="email"]').catch(() => '') || '');
const email = 'splitqa+' + (Date.now() - 60000) + '@quadly.test';
await page.fill('input[name="email"]', email);
await page.fill('input[name="password"]', 'Str0ngPass');
await page.click('.jcta');
await page.waitForTimeout(2500);
console.log('LOGIN-RESULT:', (await page.locator('.jmsg').innerText().catch(() => 'none')).slice(0, 80), '|', page.url());

// ---- switch link ----
await page.goto('http://localhost:5173/join?mode=signup', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
await page.click('.jsp-switch');
await page.waitForTimeout(600);
console.log('SWITCHED-TITLE:', await page.locator('.jtitle').innerText());

// ---- mobile ----
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
mob.on('pageerror', (e) => errors.push('mob pageerror: ' + e.message));
await mob.goto('http://localhost:5173/join?mode=signup', { waitUntil: 'domcontentloaded' });
await mob.waitForTimeout(1400);
await mob.screenshot({ path: '../unslop/join-split-mobile.png', fullPage: true });

console.log('ERRORS:', errors.length ? errors.join(' || ').slice(0, 600) : 'none');
await browser.close();
