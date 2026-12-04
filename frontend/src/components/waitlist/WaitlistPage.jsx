import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './waitlist.css';
import './waitlist-hero.css';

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
      {/* the spinning stage — three CSS rings, perspective-tilted */}
      <div className="wlh-stage" aria-hidden="true">
        <div className="wlh-ring wlh-ring--back" />
        <div className="wlh-ring wlh-ring--mid" />
        <div className="wlh-ring wlh-ring--front" />
      </div>
      <div className="wlh-fade" aria-hidden="true" />

      <div className="wlh-shell">
        <div className="wlh-top">
          <div className="wlh-brand">QUADLY</div>
          <a className="wlh-home" href="/">← Back to the landing</a>
        </div>

        <div className="wlh-content">
          <div className="wlh-icon" aria-hidden="true">Q</div>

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
