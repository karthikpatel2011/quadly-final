import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import './dashboard.css';
import Logo from '../Logo.jsx';
import PlaceholderPage from './PlaceholderPage.jsx';

/* Signed-in dashboard shell, blank-slate edition: a fixed 200px left rail
   with seven placeholder slots (the pivot enables them one at a time), the
   theme + sign-out chrome in the rail's foot, and nothing else. Unknown
   routes fall back to Placeholder 1. The 401 gate stays. */

const THEME_KEY = 'quadly:theme';

const NAV_ITEMS = [
  { id: 'placeholder-1', label: 'Placeholder 1', icon: 'home' },
  { id: 'placeholder-2', label: 'Placeholder 2', icon: 'work' },
  { id: 'placeholder-3', label: 'Placeholder 3', icon: 'squad' },
  { id: 'placeholder-4', label: 'Placeholder 4', icon: 'mics' },
  { id: 'placeholder-5', label: 'Placeholder 5', icon: 'launch' },
  { id: 'placeholder-6', label: 'Placeholder 6', icon: 'record' },
  { id: 'placeholder-7', label: 'Placeholder 7', icon: 'lock' },
];

const NAV_LABELS = Object.fromEntries(NAV_ITEMS.map((n) => [n.id, n.label]));

function routeFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '');
  const sub = path.replace(/^\/app\/?/, '');
  const hit = NAV_ITEMS.find((n) => n.id === sub);
  return hit ? hit.id : 'placeholder-1';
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
    const sync = () => setRoute(routeFromLocation());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const navigate = (id) => {
    const path = `/app/${id}`;
    if (window.location.pathname.replace(/\/+$/, '') !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(id);
    setMenuOpen(false);
    window.scrollTo(0, 0);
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
        <nav className="qd-rail__nav" aria-label="Primary">
          {NAV_ITEMS.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`qd-rail__item${route === n.id ? ' is-on' : ''}`}
              aria-current={route === n.id ? 'page' : undefined}
              onClick={() => navigate(n.id)}
            >
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
            </button>
          ))}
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
        <main className="qd-home"><PlaceholderPage label={NAV_LABELS[route]} /></main>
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
