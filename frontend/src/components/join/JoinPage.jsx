import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { apiFetch } from '../../lib/api.js';
import './join-page.css';
import Logo from '../Logo.jsx';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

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

export default function JoinPage({ inviteCode = null }) {
  const invite = inviteCode ? inviteCode.toUpperCase() : null;
  const [mode, setMode] = useState(() => (new URLSearchParams(window.location.search).get('mode') === 'login' ? 'login' : 'signup')); // the landing buttons pre-select the tab
  const [showPw, setShowPw] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [msg, setMsg] = useState('');
  const [errField, setErrField] = useState(null);



  const cardRef = useRef(null);
  const formRef = useRef(null);

  // Entrance timeline for the left panel only — the quote panel is CSS-only.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.join-card', { y: 36, scale: 0.97, opacity: 0, duration: 0.8 })
        .from('.join-left > .join-fade', { y: 18, opacity: 0, stagger: 0.07, duration: 0.55 }, 0.4);
    }, cardRef);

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
      if (password.length < 6) {
        setErrField('password');
        setStatus('error');
        setMsg('Password needs at least 6 characters.');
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

  return (
    <main className="join-fs">
      <img className="join-fs__bg" src="/art/join-meadow.png" alt="" aria-hidden="true" />
      <div className="join-fs__tint" aria-hidden="true" />

      <div className="join-fs__top">
        <a className="join-fs__brand" href="/" aria-label="Quadly home"><Logo /></a>
        <a className="join-fs__home" href="/">← Back to the landing</a>
      </div>

      <div className="join-fs__mid">
        <h1 className="join-fs__title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="join-fs__sub">{mode === 'login' ? 'Log in to continue to Quadly.' : 'Register your account and get started.'}</p>

        {invite && (
          <p className="join-fs__invite" role="note">
            <b>You’ve been invited to a Quadly squad</b> (code {invite}). We’ll put the code back in when you reach the squad page.
          </p>
        )}

        <form className="join-fs__form" onSubmit={onSubmit} onInput={() => setErrField(null)} noValidate>
          <label className={`join-fs__field ${errField === 'email' ? 'has-error' : ''}`}>
            <span className="join-fs__label">Email</span>
            <input name="email" type="email" placeholder="you@college.edu" autoComplete="email" />
          </label>

          <label className={`join-fs__field ${errField === 'password' ? 'has-error' : ''}`}>
            <span className="join-fs__labelrow">
              <span className="join-fs__label">Password</span>
              {mode === 'login' && (
                <button type="button" className="join-fs__forgot" onClick={forgot}>Forgot password?</button>
              )}
            </span>
            <span className="join-fs__wrap">
              <input
                name="password"
                type={showPw ? 'text' : 'password'}
                placeholder={mode === 'signup' ? 'Create a password' : 'Your password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className={`join-fs__eye ${showPw ? 'is-off' : ''}`}
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                <EyeIcon />
              </button>
            </span>
          </label>

          {mode === 'signup' && (
            <label className={`join-fs__field ${errField === 'confirm' ? 'has-error' : ''}`}>
              <span className="join-fs__label">Confirm password</span>
              <span className="join-fs__wrap">
                <input
                  name="confirm"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                />
              </span>
            </label>
          )}

          <button type="submit" className={`join-fs__btn ${status === 'done' ? 'is-done' : ''}`} disabled={status === 'loading'}>
            {status === 'loading' ? (
              <span className="join-fs__spinner" aria-label="One moment" />
            ) : (mode === 'signup' ? 'Try Now' : 'Log in')}
          </button>

          {msg ? <p key={msg} className={`join-fs__msg is-${status}`} role="status">{msg}</p> : null}
        </form>

        <p className="join-fs__alt">
          {mode === 'login' ? (
            <>Don&rsquo;t have an account? <button type="button" className="join-fs__switch" onClick={() => switchMode('signup')}>Sign up here</button> — register your account and get started.</>
          ) : (
            <>Already have an account? <button type="button" className="join-fs__switch" onClick={() => switchMode('login')}>Log in</button></>
          )}
        </p>
      </div>
    </main>
  );
}
