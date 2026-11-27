// Verify the top three quick actions + the Ask AI dialog end to end.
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
await page.goto('http://localhost:5173/app', { waitUntil: 'networkidle' });
await page.waitForTimeout(2200);

const actions = await page.evaluate(() => [...document.querySelectorAll('.qs-act')].map((a) => ({
  label: a.querySelector('.qs-act__label')?.textContent,
  bg: getComputedStyle(a).backgroundColor,
  border: getComputedStyle(a).borderWidth,
  square: Math.round(a.getBoundingClientRect().width) + 'x' + Math.round(a.getBoundingClientRect().height),
})));
console.log('actions:', JSON.stringify(actions, null, 1));

const buddy = await page.evaluate(() => {
  const img = document.querySelector('.qs-act--ghost .qs-act__art');
  return img ? { loaded: img.complete && img.naturalWidth > 0, natural: img.naturalWidth + 'x' + img.naturalHeight } : null;
});
console.log('buddy image:', JSON.stringify(buddy));

await page.click('.qs-act--ghost');
await page.waitForTimeout(400);
const dialog1 = await page.evaluate(() => ({
  open: Boolean(document.querySelector('.qs-ask__card')),
  title: document.querySelector('.qs-ask__title')?.textContent,
  history: document.querySelectorAll('.qs-ask__msg').length,
}));
console.log('dialog open:', JSON.stringify(dialog1));

await page.fill('.qs-ask__input', 'How do I get placed faster?');
await page.click('.qs-ask__send');
await page.waitForTimeout(1200);
const dialog2 = await page.evaluate(() => ({
  msgs: [...document.querySelectorAll('.qs-ask__msg')].map((m) => m.textContent.slice(0, 60)),
}));
console.log('conversation:', JSON.stringify(dialog2, null, 1));

await page.screenshot({ path: 'unslop/ask-ai-dialog.png' });
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
const closed = await page.evaluate(() => !document.querySelector('.qs-ask__card'));
console.log('closes on Escape:', closed);

await page.screenshot({ path: 'unslop/home-1280-dark.png', fullPage: true });
console.log('saved: unslop/ask-ai-dialog.png, unslop/home-1280-dark.png');
await browser.close();
