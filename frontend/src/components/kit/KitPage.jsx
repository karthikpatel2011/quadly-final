import { useEffect, useState } from 'react';
import './kit.css';

/* /kit — the Quadly design system, presented as a UI kit. The exact colors,
   type and components that power the dashboard and the login system. Every
   value here comes from the tokens, so the kit can never drift from the app.
   Users who ask for it at onboarding ("Do you want any UI kit?") get this. */

const COLORS = [
  { name: 'Canvas', hex: '#000000', note: 'pure black — every page' },
  { name: 'Surface', hex: '#0A0A0B', note: 'cards on the canvas' },
  { name: 'Panel', hex: '#121315', note: 'inputs, editor panels' },
  { name: 'Text', hex: '#F8FAFC', note: 'primary type' },
  { name: 'Muted', hex: '#94A3B8', note: 'secondary type' },
  { name: 'Primary', hex: '#2078FF', note: 'brand actions' },
  { name: 'Accent', hex: '#38BDF8', note: 'active indicator only' },
  { name: 'Success', hex: '#22C55E', note: 'verified work' },
  { name: 'Danger', hex: '#F87171', note: 'errors, destructive' },
];

export default function KitPage() {
  const [demoInput, setDemoInput] = useState('');
  const [demoPicked, setDemoPicked] = useState('SOC Analyst — the defence');
  const [demoBar, setDemoBar] = useState(true);

  useEffect(() => { document.title = 'Quadly — UI Kit'; }, []);

  return (
    <main className="kit">
      <header className="kit-head">
        <p className="kit-kicker">Quadly UI Kit · v1</p>
        <h1 className="kit-title">The design system, as a kit.</h1>
        <p className="kit-sub">
          The exact colors, type and components that power the Quadly dashboard
          and login system. Included when you ask for it at onboarding.
        </p>
      </header>

      {/* ---- color ---- */}
      <section className="kit-section" aria-label="Color">
        <p className="kit-label">01 — Color</p>
        <div className="kit-swatches">
          {COLORS.map((c) => (
            <div className="kit-swatch" key={c.hex}>
              <span className="kit-swatch__chip" style={{ background: c.hex }} />
              <span className="kit-swatch__name">{c.name}</span>
              <span className="kit-swatch__hex">{c.hex}</span>
              <span className="kit-swatch__note">{c.note}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---- typography ---- */}
      <section className="kit-section" aria-label="Typography">
        <p className="kit-label">02 — Typography</p>
        <div className="kit-type">
          <div className="kit-type__row">
            <span className="kit-type__sample kit-type__sample--display">Aa</span>
            <div>
              <p className="kit-type__name">Display — Poppins 700</p>
              <p className="kit-type__meta">headlines · -0.03em tracking · clamp sizes</p>
            </div>
          </div>
          <div className="kit-type__row">
            <span className="kit-type__sample kit-type__sample--body">Aa</span>
            <div>
              <p className="kit-type__name">Body — Inter 400/500</p>
              <p className="kit-type__meta">14–15.5px · 1.6–1.75 line height · #F8FAFC on black</p>
            </div>
          </div>
          <div className="kit-type__row">
            <span className="kit-type__sample kit-type__sample--mono">Aa</span>
            <div>
              <p className="kit-type__name">Mono — IBM Plex Mono</p>
              <p className="kit-type__meta">kickers, hashes, tags · 10–12px · uppercase tracking</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---- components ---- */}
      <section className="kit-section" aria-label="Components">
        <p className="kit-label">03 — Components</p>

        <div className="kit-grid">
          <div className="kit-comp">
            <p className="kit-comp__name">Buttons</p>
            <div className="kit-comp__demo kit-comp__demo--wrap">
              <button type="button" className="kit-btn kit-btn--primary">Primary action</button>
              <button type="button" className="kit-btn kit-btn--ghost">Ghost</button>
              <button type="button" className="kit-btn kit-btn--danger">Danger</button>
            </div>
          </div>

          <div className="kit-comp">
            <p className="kit-comp__name">Input</p>
            <input
              className="kit-input"
              placeholder="you@college.edu"
              value={demoInput}
              onChange={(e) => setDemoInput(e.target.value)}
            />
          </div>

          <div className="kit-comp">
            <p className="kit-comp__name">Selection rows</p>
            <div className="kit-comp__demo kit-comp__demo--col">
              {['SOC Analyst — the defence', 'Penetration tester — the offence'].map((o) => (
                <button
                  key={o}
                  type="button"
                  className={`kit-row${demoPicked === o ? ' is-on' : ''}`}
                  onClick={() => setDemoPicked(o)}
                >
                  <span className="kit-row__dot" aria-hidden="true" />
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div className="kit-comp">
            <p className="kit-comp__name">Accordion bar</p>
            <div className="kit-comp__demo">
              <div className="kit-barwrap">
                <button type="button" className="kit-bar" onClick={() => setDemoBar(!demoBar)}>
                  <span className="kit-bar__label">The tracks</span>
                  <span className="kit-bar__names">Cybersecurity · AI &amp; ML</span>
                  <span className="kit-bar__toggle" aria-hidden="true">{demoBar ? '−' : '+'}</span>
                </button>
                {demoBar && (
                  <div className="kit-bar__open">
                    <p className="kit-bar__pick">01 Cybersecurity — defend the systems everyone runs on.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---- screens ---- */}
      <section className="kit-section" aria-label="Screens">
        <p className="kit-label">04 — Screens included</p>
        <div className="kit-screens">
          <div className="kit-screen" aria-label="Login screen">
            <p className="kit-screen__name">Login / Sign-up</p>
            <div className="kit-screen__body">
              <p className="kit-screen__h">Break into cybersecurity</p>
              <span className="kit-screen__field" />
              <span className="kit-screen__field" />
              <span className="kit-screen__btn" />
            </div>
          </div>
          <div className="kit-screen" aria-label="Dashboard shell">
            <p className="kit-screen__name">Dashboard shell</p>
            <div className="kit-screen__body kit-screen__body--dash">
              <span className="kit-screen__rail" />
              <div className="kit-screen__main">
                <span className="kit-screen__line" style={{ width: '55%' }} />
                <span className="kit-screen__line" style={{ width: '80%' }} />
                <span className="kit-screen__line" style={{ width: '70%' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="kit-foot">
        <p>Quadly UI Kit v1 — included with the dashboard + login system.</p>
        <a href="/">quadly.in</a>
      </footer>
    </main>
  );
}
