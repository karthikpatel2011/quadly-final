// Landing workflow (portfolio-9) audit — loads /?section=workflow plus the
// full landing, checks the new pf-* section structure, the removed header
// button, the About strip, Students/Squads chips, and horizontal overflow at
// 360/768/1280. Saves screenshots. Run: node unslop/portfolio-check.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { chromium } = require('playwright');

const base = 'http://localhost:5173';
const runs = [
  [360, 800, '360'],
  [768, 900, '768'],
  [1280, 900, '1280'],
];

const browser = await chromium.launch();

for (const [width, height, tag] of runs) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${base}/?section=workflow`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  const probe = await page.evaluate(() => {
    const sec = document.querySelector('.pf9-section');
    const head = document.querySelector('.pf9-head');
    const cards = [...document.querySelectorAll('.pf9-card')].map((c) => {
      const r = c.getBoundingClientRect();
      return {
        title: c.querySelector('.pf9-card__title')?.textContent,
        tone: c.className.match(/pf9-card--c\d/)?.[0],
        wide: c.classList.contains('pf-card--wide'),
        bg: getComputedStyle(c).backgroundColor,
        radius: getComputedStyle(c).borderTopLeftRadius,
        padding: getComputedStyle(c).padding,
        h: Math.round(r.height),
        w: Math.round(r.width),
        feats: [...c.querySelectorAll('.pf9-card__feats li')].map((li) => li.textContent),
        artOK: Boolean(c.querySelector('.pf9-card__art').children.length),
      };
    });
    return {
      hasSection: Boolean(sec),
      title: document.querySelector('.pf9-head__title')?.textContent?.replace(/\s+/g, ' '),
      sub: document.querySelector('.pf9-head__sub')?.textContent,
      headButtons: head ? head.querySelectorAll('button, a.btn, .btn').length : -1,
      headHeight: head ? Math.round(head.getBoundingClientRect().height) : 0,
      sectionPadding: sec ? getComputedStyle(sec).padding : '',
      cards,
      about: {
        present: Boolean(document.querySelector('.wf-about')),
        label: document.querySelector('.wf-about__label')?.textContent,
        link: document.querySelector('.wf-about__link')?.getAttribute('href'),
      },
    };
  });

  console.log(`\n=== ${tag}px (overflow ${overflow}px) ===`);
  console.log('title:', JSON.stringify(probe.title));
  console.log('head buttons:', probe.headButtons, '| head height:', probe.headHeight);
  console.log('section padding:', probe.sectionPadding);
  for (const c of probe.cards) {
    console.log(
      `card ${c.tone}${c.wide ? ' wide' : ''}: ${c.w}x${c.h} r=${c.radius} pad=${c.padding} bg=${c.bg} art=${c.artOK}`,
    );
    console.log(`   "${c.title}" feats: ${c.feats.join(' | ')}`);
  }
  console.log('about strip:', JSON.stringify(probe.about));
  await page.screenshot({
    path: `unslop/portfolio-section-${tag}.png`,
    fullPage: width === 1280,
  });
  await page.close();
}

// Full landing — About strip + Students/Squads chips still present, no header
// button on the whole page beyond the known nav/hero/waitlist CTAs.
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const landing = await page.evaluate(() => {
  const sec = document.querySelector('.pf9-section');
  const rect = sec.getBoundingClientRect();
  const btnsInSection = [...sec.querySelectorAll('a, button')].map((b) => ({
    text: b.textContent.trim().slice(0, 40),
    href: b.getAttribute('href'),
  }));
  return {
    pfSectionTop: Math.round(rect.top + window.scrollY),
    aboutLink: document.querySelector('.wf-about__link')?.getAttribute('href'),
    chips: [...document.querySelectorAll('.sh-chip')].map((c) => c.textContent.trim()),
    showCase: Boolean(document.querySelector('.showcase, [class*="showcase"]')),
    btnsInSection,
  };
});
console.log('\n=== full landing (1280) ===');
console.log('pf-section top offset:', landing.pfSectionTop);
console.log('about link:', landing.aboutLink);
console.log('students/squads chips:', JSON.stringify(landing.chips));
console.log('buttons inside pf-section:', JSON.stringify(landing.btnsInSection, null, 1));

const overflowAll = await page.evaluate(() => {
  const bad = [];
  for (const w of [360, 768, 1280]) {
    /* viewport is fixed; html clip guard is checked at other widths */
  }
  return document.documentElement.scrollWidth;
});
console.log('landing html scrollWidth @1280:', overflowAll);

// Full-page screenshots of the landing for the visual check.
await page.evaluate(() => window.scrollTo(0, 0));
await page.screenshot({ path: 'unslop/landing-portfolio-full.png', fullPage: true });
await page.close();

// Overflow re-check for the full landing at 360.
const p360 = await browser.newPage({ viewport: { width: 360, height: 800 } });
await p360.goto(base, { waitUntil: 'networkidle' });
await p360.waitForTimeout(600);
const ov360 = await p360.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log('full landing overflow @360:', ov360, 'px');
await p360.screenshot({ path: 'unslop/landing-portfolio-360.png', fullPage: true });
await p360.close();

await browser.close();
console.log('\nDONE');
