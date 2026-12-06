import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { apiFetch } from '../../lib/api.js';
import './join-page.css';
import Logo from '../Logo.jsx';
import AuthVisual from './AuthVisual.jsx';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

// The live checklist under the password field — signup enforces exactly these.
const pwRules = (pw) => [
  { label: 'Least 8 characters', ok: pw.length >= 8 },
  { label: 'At least one number (0-9)', ok: /\d/.test(pw) },
  { label: 'Lowercase (a-z) and uppercase (A-Z)', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
];

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 7.5l8 5.5 8-5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="15.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
      <path
        className="join-eye__open"
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"
        fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path className="join-eye__slash" d="M4.5 19.5L19.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function TickIcon({ done }) {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" className={done ? 'is-ok' : ''}>
      <circle cx="8" cy="8" r="6.6" className="tick__ring" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path className="tick__mark" d="M5 8.2l2.1 2.1L11.2 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Panel glyphs — the craft this account is for. Pure decoration, never buttons. */
function ShieldGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M12 3l7 2.6v5.2c0 4.6-3 8.4-7 10.2-4-1.8-7-5.6-7-10.2V5.6L12 3z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 11.8l2.1 2.1 4-4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function TermGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M7 9.5l3 2.8-3 2.8M12.5 15.5H17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChipGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <rect x="10" y="10" width="4" height="4" rx="1" fill="currentColor" />
      <path d="M9 3.5v3M15 3.5v3M9 17.5v3M15 17.5v3M3.5 9h3M3.5 15h3M17.5 9h3M17.5 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function FlagGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M6 21V4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6 5h11.5l-2.6 3.5 2.6 3.5H6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export default function JoinPage({ inviteCode = null }) {
  const invite = inviteCode ? inviteCode.toUpperCase() : null;
  const [mode, setMode] = useState(() => (new URLSearchParams(window.location.search).get('mode') === 'login' ? 'login' : 'signup')); // the landing buttons pre-select the side
  const [showPw, setShowPw] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [msg, setMsg] = useState('');
  const [errField, setErrField] = useState(null);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');

  const rootRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.jform', { y: 26, opacity: 0, duration: 0.65 })
        .from('.jhead > *', { y: 16, opacity: 0, stagger: 0.07, duration: 0.45 }, 0.15)
        .from('.jcard', { scale: 0.9, opacity: 0, stagger: 0.12, duration: 0.55, ease: 'back.out(1.6)' }, 0.3)
        .from('.jdot', { y: 14, opacity: 0, stagger: 0.06, duration: 0.4 }, 0.55);
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const switchMode = (next) => {
    if (next === mode || status === 'loading') return;
    setStatus('idle');
    setMsg('');
    setErrField(null);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !formRef.current) {
      setMode(next);
      return;
    }
    gsap.to(formRef.current, {
      opacity: 0,
      y: -10,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setMode(next);
        gsap.fromTo(formRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out' });
      },
    });
  };

  const forgot = () => {
    setStatus('idle');
    setMsg('Password reset arrives with the beta — register now and your spot is saved.');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading' || status === 'done') return;

    const data = new FormData(e.currentTarget);
    const password = String(data.get('password') || '');

    if (mode === 'signup') {
      const email = String(data.get('email') || '').trim();
      const confirm = String(data.get('confirm') || '');

      if (!EMAIL_RE.test(email)) {
        setErrField('email');
        setStatus('error');
        setMsg('Enter a valid email address.');
        return;
      }
      if (pwRules(password).some((r) => !r.ok)) {
        setErrField('password');
        setStatus('error');
        setMsg('Password needs 8+ characters, a number, and both letter cases.');
        return;
      }
      if (password !== confirm) {
        setErrField('confirm');
        setStatus('error');
        setMsg('Passwords do not match.');
        return;
      }

      setStatus('loading');
      try {
        const res = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, confirm }) });
        try {
          localStorage.setItem('quadly:token', res.token);
          if (invite) sessionStorage.setItem('quadly:pendingInvite', JSON.stringify({ code: invite }));
          localStorage.setItem('quadly:email', res.email);
        } catch {
          /* storage unavailable */
        }
        setStatus('done');
        setMsg('Account created — welcome, ' + res.email + '. Let’s set you up.');
        setTimeout(() => window.location.assign('/onboarding'), 900);
      } catch (err) {
        setStatus('error');
        setMsg(err.message);
        // The email exists (maybe from an earlier session): drop the user on
        // the login form instead of leaving them in the register flow.
        if (/already registered/i.test(err.message)) {
          switchMode('login');
          setMsg('That email is registered — enter your password and log in.');
        }
      }
      return;
    }

    const email = String(data.get('email') || '').trim();
    if (!EMAIL_RE.test(email)) {
      setErrField('email');
      setStatus('error');
      setMsg('Enter the email you registered with.');
      return;
    }
    if (password.length < 6) {
      setErrField('password');
      setStatus('error');
      setMsg('Password needs at least 6 characters.');
      return;
    }

    setStatus('loading');
    try {
      const res = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      try {
        localStorage.setItem('quadly:token', res.token);
        localStorage.setItem('quadly:email', res.email);
      } catch {
        /* storage unavailable */
      }
      setStatus('done');
      if (res.onboarded) {
        setMsg('Welcome back, ' + res.email + '. Opening your dashboard…');
        setTimeout(() => window.location.assign('/app'), 700);
      } else {
        setMsg('Welcome back — let’s finish your setup.');
        setTimeout(() => window.location.assign('/onboarding'), 900);
      }
    } catch (err) {
      setStatus('error');
      setMsg(err.message);
    }
  };

  const rules = pwRules(pw);
  const emailOk = EMAIL_RE.test(email);
  const confirmOk = mode === 'signup' && confirm.length > 0 && confirm === pw;

  return (
    <main className="join-sp" ref={rootRef}>
      <section className="join-sp__form">
        <div className="jsp-top">
          <a className="jsp-back" href="/" aria-label="Back to the Quadly landing">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <span className="jsp-brand"><Logo /></span>
          <button type="button" className="jsp-switch" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? <>New here? <b>Sign up</b></> : <>Already a member? <b>Log in</b></>}
          </button>
        </div>

        <div className="jform" ref={formRef}>
          <div className="jhead">
            <h1 className="jtitle">{mode === 'login' ? 'Welcome back' : 'Sign Up'}</h1>
            {invite && (
              <p className="jinvite" role="note">
                <b>You’ve been invited to a Quadly squad</b> (code {invite}). We’ll put the code back in when you reach the squad page.
              </p>
            )}
          </div>

          <form onSubmit={onSubmit} onInput={() => setErrField(null)} noValidate>
            <label className={`jfield ${errField === 'email' ? 'has-error' : ''}`}>
              <span className="jfield__icon"><MailIcon /></span>
              <input
                name="email"
                type="email"
                placeholder="Email address"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailOk && <span className="jfield__ok" aria-hidden="true"><TickIcon done /></span>}
            </label>

            <label className={`jfield ${errField === 'password' ? 'has-error' : ''}`}>
              <span className="jfield__icon"><LockIcon /></span>
              <input
                name="password"
                type={showPw ? 'text' : 'password'}
                placeholder={mode === 'signup' ? 'Create a password' : 'Your password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={pw}
                onChange={(e) => setPw(e.target.value)}
              />
              <button
                type="button"
                className={`jeye ${showPw ? 'is-off' : ''}`}
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                <EyeIcon />
              </button>
            </label>

            {mode === 'signup' && (
              <ul className="jrules" aria-label="Password rules">
                {rules.map((r) => (
                  <li key={r.label} className={`jrules__item ${r.ok ? 'is-ok' : ''}`}>
                    <TickIcon done={r.ok} />
                    <span>{r.label}</span>
                  </li>
                ))}
              </ul>
            )}

            {mode === 'signup' && (
              <label className={`jfield ${errField === 'confirm' ? 'has-error' : ''}`}>
                <span className="jfield__icon"><LockIcon /></span>
                <input
                  name="confirm"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
                {confirmOk && <span className="jfield__ok" aria-hidden="true"><TickIcon done /></span>}
              </label>
            )}

            {mode === 'login' && (
              <div className="jrow-forgot">
                <button type="button" className="jforgot" onClick={forgot}>Forgot password?</button>
              </div>
            )}

            <button type="submit" className={`jcta ${status === 'done' ? 'is-done' : ''}`} disabled={status === 'loading'}>
              {status === 'loading' ? (
                <span className="jcta__spinner" aria-label="One moment" />
              ) : (
                <>{mode === 'signup' ? 'Sign Up' : 'Log In'} <span className="jcta__arrow" aria-hidden="true">→</span></>
              )}
            </button>

            {msg ? <p key={msg} className={`jmsg is-${status}`} role="status">{msg}</p> : null}
          </form>
        </div>
      </section>

      <aside className="join-sp__panel" aria-hidden="true">
        <div className="jsp-glow" />
        <AuthVisual />

        <div className="jcard jcard--run">
          <span className="jcard__label">90-day proof run</span>
          <span className="jcard__value">42</span>
          <svg className="jcard__spark" viewBox="0 0 96 28" preserveAspectRatio="none">
            <polyline
              points="0,24 12,21 24,22 36,16 48,17 60,11 72,12 84,6 96,4"
              fill="none" stroke="#8dffa4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            />
            <circle cx="96" cy="4" r="2.6" fill="#8dffa4" />
          </svg>
        </div>

        <div className="jcard jcard--proof">
          <span className="jcard__title">Your proof, your rules.</span>
          <span className="jcard__sub">Missions ship artifacts — not marks on a resume.</span>
        </div>

        <div className="jdots">
          <span className="jdot"><ShieldGlyph /></span>
          <span className="jdot"><TermGlyph /></span>
          <span className="jdot"><ChipGlyph /></span>
          <span className="jdot"><FlagGlyph /></span>
        </div>
      </aside>
    </main>
  );
}
