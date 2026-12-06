import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import './dashboard.css';
import Logo from '../Logo.jsx';
import PlaceholderPage from './PlaceholderPage.jsx';
import Home from './Home.jsx';
import LearnPage from './LearnPage.jsx';
import { PracticeHome, LabsPage, SocShiftPage, IncidentPage, CommandTrainerPage } from './practice/Benches.jsx';
import IncidentRoom from './practice/IncidentRoom.jsx';
import DrillPage from './practice/DrillPage.jsx';
import PostmortemPage from './practice/PostmortemPage.jsx';
import RecordPage from './practice/RecordPage.jsx';
import NightsHome from './practice/PracticeHome.jsx';

/* Signed-in dashboard shell: a fixed 200px left rail with the seven real
   sections (Home, Learn, Practice, Projects, Community, Jobs, Profile).
   Practice drills open in the rail to its four sub-items. Views render as
   labeled placeholders until each section is built; the 401 gate stays. */

const THEME_KEY = 'quadly:theme';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'learn', label: 'Learn', icon: 'graduation' },
  {
    id: 'practice',
    label: 'Practice',
    icon: 'practice',
    children: [
      { id: 'practice/labs', label: 'Labs', icon: 'code' },
      { id: 'practice/soc-shift', label: 'SOC Shift', icon: 'clock' },
      { id: 'practice/incident-week', label: 'Incident of the Week', icon: 'incident' },
      { id: 'practice/command-writer', label: 'Command Trainer', icon: 'hash' },
    ],
  },
  { id: 'projects', label: 'Projects', icon: 'projects' },
  { id: 'community', label: 'Community', icon: 'squad' },
  { id: 'jobs', label: 'Jobs', icon: 'work' },
  { id: 'profile', label: 'Profile', icon: 'user' },
];

const NAV_LABELS = Object.fromEntries(
  NAV_ITEMS.flatMap((n) => [[n.id, n.label], ...(n.children || []).map((c) => [c.id, c.label])]),
);
Object.assign(NAV_LABELS, {
  'practice/incident': 'Incident room',
  'practice/postmortem': 'Incident report',
  'practice/record': 'Proof record',
  'practice/drill': 'Nightly drill',
});
const ROUTES = new Set(Object.keys(NAV_LABELS));

function routeFromLocation() {
  const sub = window.location.pathname.replace(/\/+$/, '').replace(/^\/app\/?/, '');
  if (sub === 'learn' || sub.startsWith('learn/')) return 'learn'; // the path + its step pages
  if (sub === 'practice' || sub.startsWith('practice/')) return sub; // the nights + benches
  return ROUTES.has(sub) ? sub : 'home';
}

function authHeaders() {
  let token = null;
  try {
    token = localStorage.getItem('quadly:token');
  } catch {
    /* storage unavailable */
  }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` };
}

function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export default function Dashboard() {
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [payload, setPayload] = useState(null);
  const [theme, setTheme] = useState(() => lsGet(THEME_KEY, 'dark'));
  const [menuOpen, setMenuOpen] = useState(false); // mobile rail
  const [route, setRoute] = useState(routeFromLocation);
  const [practiceOpen, setPracticeOpen] = useState(() => routeFromLocation().startsWith('practice'));
  const navRef = useRef(null);
  const firstRailPaint = useRef(true);

  /* The dashboard request doubles as the auth gate: a 401 means the session
     is gone and the join flow takes over. */
  const load = useCallback(() => {
    const ctrl = new AbortController();
    apiFetch('/dashboard', { headers: authHeaders(), signal: ctrl.signal })
      .then((res) => {
        if (ctrl.signal.aborted) return;
        setPayload(res);
        setPhase('ready');
      })
      .catch((err) => {
        if (ctrl.signal.aborted || err.name === 'AbortError') return;
        if (err.message.includes('401') || /Not signed in/i.test(err.message)) {
          window.location.assign('/join');
          return;
        }
        setPhase('error');
      });
    return ctrl;
  }, []);

  useEffect(() => {
    const ctrl = load();
    return () => ctrl.abort();
  }, [load]);

  useEffect(() => {
    document.documentElement.style.colorScheme = theme === 'light' ? 'light' : 'dark';
  }, [theme]);

  // The gate: a signed-in student who never completed onboarding goes there
  // first — the dashboard does not open until the setup exists.
  useEffect(() => {
    if (phase === 'ready' && payload && !payload.onboarded) {
      window.location.assign('/onboarding');
    }
  }, [phase, payload]);

  useEffect(() => {
    document.title = `Quadly — ${NAV_LABELS[route] ?? 'Quadly'}`;
  }, [route]);

  useEffect(() => {
    const sync = () => {
      const next = routeFromLocation();
      setRoute(next);
      setPracticeOpen(next.startsWith('practice')); // back/forward keeps the fold honest
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // The Practice bar unfolds: the bar eases to its height while the four
  // sub-items drift in with a tiny stagger; folding runs the reverse. The
  // first paint skips it (deep links open already settled) and reduced
  // motion gets the instant CSS swap instead.
  useEffect(() => {
    if (firstRailPaint.current) {
      firstRailPaint.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bar = navRef.current?.querySelector('.qd-rail__sub');
    if (!bar) return;
    if (practiceOpen) {
      // fromTo with the measured content height: the CSS baseline already
      // released the height when data-open flipped, so the start must be
      // pinned here, not read from the bar.
      gsap.fromTo(bar, { height: 0, opacity: 0 }, {
        height: () => bar.scrollHeight, opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: true,
        onComplete: () => gsap.set(bar, { clearProps: 'height,opacity' }), // hand the open height back to CSS
      });
      gsap.fromTo(bar.children, { opacity: 0, x: -8 }, {
        opacity: 1, x: 0, duration: 0.26, stagger: 0.045, ease: 'power2.out', delay: 0.05, clearProps: 'opacity,transform', overwrite: true,
      });
    } else {
      gsap.to(bar, {
        height: 0, opacity: 0, duration: 0.24, ease: 'power2.in', overwrite: true,
        onComplete: () => gsap.set(bar, { clearProps: 'height,opacity' }),
      });
    }
  }, [practiceOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const navigate = (id) => {
    const path = id === 'home' ? '/app' : `/app/${id}`;
    if (window.location.pathname.replace(/\/+$/, '') !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(id);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  };

  // Top-level clicks: Practice drills open (click it again to fold), every
  // other section folds it back. Sub-items keep it open. Before a fold, the
  // bar's current height is frozen inline — the data-open CSS would snap it
  // shut the moment the attribute flips, leaving nothing to animate.
  const foldFreeze = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !practiceOpen) return;
    const bar = navRef.current?.querySelector('.qd-rail__sub');
    if (bar) gsap.set(bar, { height: bar.offsetHeight, opacity: 1 });
  };

  const go = (id) => {
    const willOpen = id === 'practice' || id.startsWith('practice/');
    if (!willOpen) foldFreeze();
    setPracticeOpen(willOpen);
    navigate(id);
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    lsSet(THEME_KEY, next);
  };

  useEffect(() => {
    const onTheme = (e) => {
      const next = e.detail === 'light' ? 'light' : 'dark';
      setTheme(next);
      lsSet(THEME_KEY, next);
    };
    window.addEventListener('quadly:set-theme', onTheme);
    return () => window.removeEventListener('quadly:set-theme', onTheme);
  }, []);

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST', headers: authHeaders() });
    } catch {
      /* session may already be gone */
    }
    try {
      localStorage.removeItem('quadly:token');
      localStorage.removeItem('quadly:email');
    } catch {
      /* storage unavailable */
    }
    window.location.assign('/join');
  };

  const avatarNum = (payload?.avatar || '').replace(/[^0-9]/g, '');

  if (phase === 'loading') {
    return (
      <div className="qd-app" data-qd-theme={theme}>
        <aside className="qd-rail" aria-hidden="true">
          <span className="skeleton" style={{ width: 96, height: 24 }} />
          <div className="qd-rail__nav">
            <span className="skeleton" style={{ height: 40 }} />
            <span className="skeleton" style={{ height: 40 }} />
            <span className="skeleton" style={{ height: 40 }} />
          </div>
        </aside>
        <div className="qd-main">
          <main className="qd-home">
            <div className="skeleton qd-card" style={{ height: 160 }} />
          </main>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="qd-app" data-qd-theme={theme}>
        <main className="qd-center" role="alert">
          <h1 className="qd-h2">Couldn’t load your dashboard</h1>
          <p className="qd-muted">Check your connection and try again.</p>
          <button
            type="button"
            className="qd-btn qd-btn--primary"
            onClick={() => { setPhase('loading'); load(); }}
          >
            Retry
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="qd-app" data-qd-theme={theme}>
      <aside className={`qd-rail${menuOpen ? ' is-open' : ''}`}>
        <a className="qd-rail__logo" href="/" aria-label="Quadly home site"><Logo /></a>
        <nav className="qd-rail__nav" aria-label="Primary" ref={navRef}>
          {NAV_ITEMS.map((n) => {
            const kids = n.children || [];
            return (
              <div key={n.id} className="qd-rail__group">
                <button
                  type="button"
                  className={`qd-rail__item${route === n.id ? ' is-on' : ''}`}
                  aria-current={route === n.id ? 'page' : undefined}
                  aria-expanded={kids.length > 0 ? practiceOpen : undefined}
                  onClick={() => {
                    if (kids.length === 0) return go(n.id);
                    if (route === n.id) { foldFreeze(); setPracticeOpen((o) => !o); } // second tap folds it
                    else go(n.id); // first tap goes inside Practice
                  }}
                >
                  <Icon name={n.icon} size={18} />
                  <span>{n.label}</span>
                  {kids.length > 0 && (
                    <span className="qd-rail__chev" aria-hidden="true"><Icon name="chevron" size={14} /></span>
                  )}
                </button>
                {kids.length > 0 && (
                  <div className="qd-rail__sub" data-open={practiceOpen} inert={!practiceOpen}>
                    {kids.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`qd-rail__item qd-rail__item--sub${route === c.id ? ' is-on' : ''}`}
                        aria-current={route === c.id ? 'page' : undefined}
                        onClick={() => go(c.id)}
                      >
                        <Icon name={c.icon} size={15} />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* The rail foot carries the only live chrome left: theme + sign-out. */}
        <div className="qd-rail__foot">
          <button
            type="button"
            className="qd-rail__footbtn"
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            onClick={toggleTheme}
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
          </button>
          <div className="qd-rail__acctwrap">
            <button
              type="button"
              className="qd-avatar qd-avatar--btn qd-rail__avatar"
              aria-label="Sign out"
              title="Sign out"
              onClick={logout}
            >
              {avatarNum
                ? <img src={`/avatars/${avatarNum.padStart(2, '0')}.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
                : '↩'}
            </button>
          </div>
        </div>
      </aside>
      {menuOpen && (
        <button
          type="button"
          className="qd-rail__outside"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="qd-main">
        <main className="qd-home">
          {route === 'home' ? <Home />
            : route === 'learn' ? <LearnPage />
            : route === 'practice' ? <NightsHome />
            : route === 'practice/incident' ? <IncidentRoom />
            : route === 'practice/drill' ? <DrillPage />
            : route === 'practice/postmortem' ? <PostmortemPage />
            : route === 'practice/record' ? <RecordPage />
            : route === 'practice/labs' ? <LabsPage />
            : route === 'practice/soc-shift' ? <SocShiftPage />
            : route === 'practice/incident-week' ? <IncidentPage />
            : route === 'practice/command-writer' ? <CommandTrainerPage />
            : <PlaceholderPage label={NAV_LABELS[route]} />}
        </main>
      </div>
      <button
        type="button"
        className="qd-rail__burger"
        aria-label="Open navigation"
        onClick={() => setMenuOpen(true)}
      >
        <Icon name="home" size={18} />
      </button>
    </div>
  );
}
