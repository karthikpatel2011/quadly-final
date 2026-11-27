// Portfolio-9 card layout probe — containment, clipping, and how the free
// space inside each card is distributed around the art (the "empty band"
// check: air above the art vs air below it should stay within ~40% of each
// other, and no element may escape its card).
// Run: node unslop/pf9-layout.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const browser = await chromium.launch();
for (const [w, h] of [[360, 800], [768, 900], [1280, 900]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('http://localhost:5173/?section=workflow', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const out = { cards: [], problems: [] };
    document.querySelectorAll('.pf9-card').forEach((card, i) => {
      const cr = card.getBoundingClientRect();
      if (card.scrollHeight > card.clientHeight + 1) {
        out.problems.push(`card ${i}: vertical clip ${card.scrollHeight - card.clientHeight}px`);
      }
      card.querySelectorAll('*').forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.width === 0 && b.height === 0) return;
        if (b.left < cr.left - 2 || b.right > cr.right + 2 || b.top < cr.top - 2 || b.bottom > cr.bottom + 2) {
          out.problems.push(`card ${i}: "${el.className}" escapes bounds`);
        }
      });
      const text = card.querySelector('.pf9-card__text').getBoundingClientRect();
      const art = card.querySelector('.pf9-card__art').getBoundingClientRect();
      const above = Math.round(art.top - text.bottom);
      const below = Math.round(cr.bottom - art.bottom - 32); // minus card padding
      out.cards.push({ i, above, below, h: Math.round(cr.height) });
    });
    return out;
  });
  console.log(`\n=== ${w}px ===`);
  r.cards.forEach((c) =>
    console.log(`card ${c.i}: h=${c.h} air above art ${c.above}px / below ${c.below}px`),
  );
  console.log('problems:', r.problems.length ? r.problems : 'none');
  await page.close();
}
await browser.close();
console.log('DONE');
