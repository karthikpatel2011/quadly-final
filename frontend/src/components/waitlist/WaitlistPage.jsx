import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import Logo from '../Logo.jsx';
import './waitlist.css';
import './waitlist-hero.css';

// The ecosystem that surrounds the proof — mail, colleges, companies, cloud.
// Neutral inline icons (no third-party trademarks), orbiting the Quadly logo.
const LOGOS = {
  google: (
    <svg viewBox="0 0 24 24" width="26" height="26">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0012 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 015.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 001 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  ),
  microsoft: (
    <svg viewBox="0 0 23 23" width="24" height="24">
      <rect x="1" y="1" width="10" height="10" fill="#F25022" />
      <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
      <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
      <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" width="25" height="25" fill="#181717">
      <path d="M12 .3a12 12 0 00-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016 0c2.28-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.21.69.82.57A12 12 0 0012 .3" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="24" height="24">
      <path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  ),
  gmail: (
    <svg viewBox="0 0 24 24" width="25" height="25">
      <path fill="#EA4335" d="M24 5.46v13.9a1.64 1.64 0 01-1.64 1.64h-3.81V11.73L12 16.64l-6.55-4.91v9.46H1.64A1.64 1.64 0 010 19.36V5.46C0 3.43 1.63 3.43 2.64 4.1L12 11.1l9.36-7c1.01-.67 2.64-.67 2.64 1.36z" />
    </svg>
  ),
  aws: (
    <svg viewBox="0 0 32 20" width="30" height="19">
      <text x="16" y="12" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="13" fill="#232F3E">aws</text>
      <path d="M6 15.5c6.5 3 14 2.6 19.5-.6" fill="none" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M25.5 14.2l1.6.6-.5 1.7" fill="none" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  zoho: (
    <svg viewBox="0 0 44 18" width="42" height="17">
      <text x="22" y="13.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="14" fill="#226DB4">zoho</text>
    </svg>
  ),
  figma: (
    <svg viewBox="0 0 16 24" width="17" height="25">
      <path fill="#0ACF83" d="M8 24a4 4 0 004-4v-4H8a4 4 0 000 8z" />
      <path fill="#A259FF" d="M4 16a4 4 0 014-4h4v8H8a4 4 0 01-4-4z" />
      <path fill="#F24E1E" d="M4 8a4 4 0 014-4h4v8H8a4 4 0 01-4-4z" />
      <path fill="#FF7262" d="M12 4v8h4a4 4 0 000-8h-4z" />
      <path fill="#1ABCFE" d="M12 12a4 4 0 118 0 4 4 0 01-8 0z" />
    </svg>
  ),
  notion: (
    <svg viewBox="0 0 24 24" width="24" height="24">
      <rect x="2" y="2" width="20" height="20" rx="3" fill="#fff" stroke="#d4d4d8" />
      <text x="12" y="17.5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="15" fill="#111">N</text>
    </svg>
  ),
};

/* The pre-launch waitlist hero — the 21st.dev WaitlistHero ported to this
   repo's rules: plain JSX + tokens (no TS, no Tailwind), the decorative
   spinning rings drawn in CSS (no external images), and the form wired to
   the REAL /api/waitlist (ref codes, honeypot, duplicate-friendly, invite
   link on success). The demo's simulated delay became a live API call. */

const EMPTY_FORM = { email: '', company_website: '' };

// The confetti burst — same physics as the reference component.
function fireConfetti(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const particles = [];
  const colors = ['#7c79f2', '#2fd27d', '#ffb454', '#f472b6', '#ffffff'];
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 2) * 10,
      life: 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 4 + 2,
    });
  }
  const animate = () => {
    if (particles.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.5;
      p.life -= 2;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life / 100);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      if (p.life <= 0) particles.splice(i, 1);
    }
    requestAnimationFrame(animate);
  };
  animate();
}

export default function WaitlistPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('idle'); // idle | loading | success
  const [formError, setFormError] = useState('');
  const [joined, setJoined] = useState(null); // { joinNumber, referralCode, position }
  const [count, setCount] = useState(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    apiFetch('/waitlist/count').then((d) => setCount(d.count)).catch(() => setCount(null));
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setFormError('That email doesn’t look right.');
      return;
    }
    setStatus('loading');
    try {
      const result = await apiFetch('/waitlist', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          ref: new URLSearchParams(window.location.search).get('ref') || '',
        }),
      });
      setJoined(result);
      setStatus('success');
      apiFetch('/waitlist/count').then((d) => setCount(d.count)).catch(() => {});
      fireConfetti(canvasRef.current);
    } catch (err) {
      setStatus('idle');
      setFormError(err.message || 'Could not join — try again in a moment.');
    }
  }

  const inviteLink = joined ? `${window.location.origin}/?ref=${joined.referralCode}` : '';

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false); // clipboard blocked (non-HTTPS dev): the input still holds the link
    }
  }

  return (
    <main className="wlh-page">
      {/* the orbiting ecosystem — mail, colleges, companies, cloud */}
      <div className="wlh-stage" aria-hidden="true">
        <div className="wlh-orbit wlh-orbit--back">
          {[['gmail', 0], ['notion', 72], ['aws', 144], ['zoho', 216], ['figma', 288]].map(([icon, a]) => (
            <div key={icon + a} className="wlh-orbit__pos" style={{ '--a': a + 'deg', '--r': '46vmax' }}>
              <div className="wlh-orbit__steady"><div className="wlh-orbit__spin">
                <span className="wlh-tile wlh-tile--dim">{LOGOS[icon]}</span>
              </div></div>
            </div>
          ))}
        </div>
        <div className="wlh-orbit wlh-orbit--mid">
          {[['google', 20], ['github', 110], ['microsoft', 200], ['linkedin', 290]].map(([icon, a]) => (
            <div key={icon + a} className="wlh-orbit__pos" style={{ '--a': a + 'deg', '--r': '30vmax' }}>
              <div className="wlh-orbit__steady"><div className="wlh-orbit__spin">
                <span className="wlh-tile">{LOGOS[icon]}</span>
              </div></div>
            </div>
          ))}
        </div>
        <div className="wlh-orbit wlh-orbit--front">
          {[['google', 60], ['github', 180], ['figma', 300]].map(([icon, a]) => (
            <div key={icon + a} className="wlh-orbit__pos" style={{ '--a': a + 'deg', '--r': '19vmax' }}>
              <div className="wlh-orbit__steady"><div className="wlh-orbit__spin">
                <span className="wlh-tile wlh-tile--hot">{LOGOS[icon]}</span>
              </div></div>
            </div>
          ))}
        </div>
      </div>
      <div className="wlh-fade" aria-hidden="true" />

      <div className="wlh-shell">
        <div className="wlh-top">
          <Logo className="wlh-brandlogo" />
          <a className="wlh-home" href="/">← Back to the landing</a>
        </div>

        <div className="wlh-content">
          <div className="wlh-icon" aria-hidden="true">
            <img src="/art/quadly-logo.png" alt="" />
          </div>

          <h1 className="wlh-title">
            Resume is dead.
            <br />
            <span className="wlh-title__proof">Show your proof.</span>
          </h1>
          <p className="wlh-sub">Build real projects with AI. Get a verified link that gets you hired.</p>

          <div className="wlh-formzone">
            <canvas ref={canvasRef} className="wlh-confetti" aria-hidden="true" />

            {/* success — the glowing pill, then the invite card */}
            {status === 'success' && joined && (
              <>
                <div className="wlh-success">
                  <span className="wlh-success__check" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                      <path className="wlh-checkmark" d="M5 13l4 4L19 7" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>You're on the list!</span>
                  <span className="wlh-success__ring" aria-hidden="true" />
                  <span className="wlh-success__ring wlh-success__ring--late" aria-hidden="true" />
                </div>
                <p className="wlh-joinedline">
                  Founding member <b>#{joined.joinNumber}</b> · position <b>#{joined.position}</b> on the list.
                </p>
                <div className="wlh-invite">
                  <div className="wlh-invite__label">YOUR INVITE LINK</div>
                  <div className="wlh-invite__row">
                    <input type="text" readOnly value={inviteLink} onFocus={(e) => e.target.select()} aria-label="Your invite link" />
                    <button type="button" className={copied ? 'copied' : ''} onClick={copyInvite}>
                      {copied ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                  <p className="wlh-invite__hint">Share it in class groups, WhatsApp — every signup through it moves you up.</p>
                </div>
              </>
            )}

            {/* form — the pill with the embedded button */}
            {status !== 'success' && (
              <form onSubmit={submit} noValidate>
                {/* honeypot: humans never see or fill this */}
                <input
                  type="text"
                  name="company_website"
                  className="wlh-honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.company_website}
                  onChange={set('company_website')}
                />
                <div className="wlh-pill">
                  <input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={form.email}
                    disabled={status === 'loading'}
                    onChange={set('email')}
                    aria-label="Your email"
                  />
                  <button type="submit" disabled={status === 'loading'}>
                    {status === 'loading' ? <span className="wlh-spinner" aria-label="Joining…" /> : 'Join waitlist'}
                  </button>
                </div>
                {formError && <p className="wlh-error" role="alert">{formError}</p>}
                {count !== null && (
                  <p className="wlh-count">
                    {count === 0 ? 'The list starts with you' : (
                      <><b>{count.toLocaleString('en-IN')}</b> {count === 1 ? 'student' : 'students'} already waiting</>
                    )}
                  </p>
                )}
              </form>
            )}
          </div>

          <footer className="wlh-foot">#ProofOverResume · coming soon</footer>
        </div>
      </div>
    </main>
  );
}
