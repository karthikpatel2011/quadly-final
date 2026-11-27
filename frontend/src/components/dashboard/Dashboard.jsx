import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import './dashboard.css';
import './workspace.css';
import Logo from '../Logo.jsx';
import SquadPage from './SquadPage.jsx';
import ContestsPage from './ContestsPage.jsx';
import InterviewsDashboard from './interviews/InterviewsDashboard.jsx';
import InterviewSetup from './interviews/InterviewSetup.jsx';
import InterviewRoom from './interviews/InterviewRoom.jsx';
import InterviewReport from './interviews/InterviewReport.jsx';
import PracticeHome from './practice/PracticeHome.jsx';
import DrillPage from './practice/DrillPage.jsx';
import IncidentRoom from './practice/IncidentRoom.jsx';
import PostmortemPage from './practice/PostmortemPage.jsx';
import RecordPage from './practice/RecordPage.jsx';
import LaunchpadPage from './LaunchpadPage.jsx';
import ProfilePage from './ProfilePage.jsx';
import SettingsPage from './SettingsPage.jsx';
import Home from './Home.jsx';

/* Signed-in dashboard shell, in the bento system: a fixed 200px left rail
   (transparent on the #050507 canvas, active item wrapped in the stark
   white pill), a 72px header, and the workspace below. Unknown routes fall
   back to Home. The 401 gate and the verified sign-out stay. */

const THEME_KEY = 'quadly:theme';

const NAV_ITEMS = [
  { id: 'app', label: 'Home', icon: 'home' },
  { id: 'practice', label: 'Workspace', icon: 'work' },
  { id: 'squad', label: 'Squad', icon: 'squad' },
  {
    id: 'interviews',
    label: 'Interviews',
    icon: 'mics',
    children: [
      { id: 'interviews/dash', label: 'Dashboard' },
      { id: 'interviews/mock', label: 'Mock interview' },
      { id: 'interviews/drive', label: 'Mock drive' },
    ],
  },
  // Real internships, not college boards — curated starting points.
  { id: 'launchpad', label: 'Launchpad', icon: 'launch' },
  { id: 'profile', label: 'Profile', icon: 'record' },
  { id: 'settings', label: 'Settings', icon: 'lock' },
];

// Real routes that live under a group but don't need a rail entry. The
// incident room, drill, postmortem, and record open from inside Workspace.
const EXTRA_ROUTES = new Set([
  'interviews/setup', 'interviews/report',
  'practice/incident', 'practice/postmortem', 'practice/record', 'practice/drill',
]);

const NAV_LABELS = Object.fromEntries([
  ...NAV_ITEMS.flatMap((n) => [n, ...(n.children ?? [])]),
  ...[...EXTRA_ROUTES].map((id) => ({ id, label: id.split('/').pop().replace(/^\w/, (c) => c.toUpperCase()) })),
].map((n) => [n.id, n.label]));

function routeFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '' || path === '/app') return 'app';
  const sub = path.replace(/^\/app\/?/, '');
  if (sub === 'interviews') return 'interviews/dash';
  if (sub === 'practice' || sub === 'practice/home') return 'practice';
  for (const n of NAV_ITEMS) {
    if (n.id === sub || n.children?.some((c) => c.id === sub)) return sub;
  }
  if (EXTRA_ROUTES.has(sub)) return sub;
  return 'app';
}

function navPath(id) {
  if (id === 'app') return '/app';
  if (id === 'interviews/mock') return '/app/interviews';
  return `/app/${id}`;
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
  const [acctOpen, setAcctOpen] = useState(false); // account menu
  const [route, setRoute] = useState(routeFromLocation);

  /* The dashboard request doubles as the auth gate: a 401 means the session
     is gone and the join flow takes over. No cached fallback render — a
     shell with no content has nothing honest to show offline. */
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

  useEffect(() => {
    document.title = route === 'app' ? 'Quadly — Home' : `Quadly — ${NAV_LABELS[route] ?? 'Quadly'}`;
  }, [route]);

  useEffect(() => {
    const sync = () => setRoute(routeFromLocation());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useEffect(() => {
    if (!menuOpen && !acctOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setAcctOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, acctOpen]);

  const navigate = (id) => {
    const path = navPath(id);
    if (window.location.pathname.replace(/\/+$/, '') !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(id);
    setMenuOpen(false);
    setAcctOpen(false);
    window.scrollTo(0, 0);
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    lsSet(THEME_KEY, next);
  };

  // Settings changes the theme through this event so the whole shell applies
  // it live (the toggle above stays for the top bar).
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

  const firstName = payload?.name ? payload.name.split(' ')[0] : payload?.email?.split('@')[0] || '';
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
          <header className="qd-head" aria-hidden="true">
            <div className="qd-head__in">
              <span className="qd-head__spacer" />
              <span className="skeleton" style={{ width: 30, height: 30 }} />
            </div>
          </header>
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

  // The live interview takes over the whole viewport — no dashboard chrome.
  if (route === 'interviews/mock') {
    return <InterviewRoom />;
  }

  const isOn = (n) => n.id === route || n.children?.some((c) => c.id === route);

  return (
    <div className="qd-app" data-qd-theme={theme}>
      <aside className={`qd-rail${menuOpen ? ' is-open' : ''}`}>
        <a className="qd-rail__logo" href="/" aria-label="Quadly home site"><Logo /></a>
        <nav className="qd-rail__nav" aria-label="Primary">
          {NAV_ITEMS.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`qd-rail__item${isOn(n) ? ' is-on' : ''}`}
              aria-current={isOn(n) ? 'page' : undefined}
              onClick={() => navigate(n.children ? n.children[0].id : n.id)}
            >
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        {/* The rail carries everything the old top bar did: theme, account,
            sign-out — no top bar, the sidebar is the whole chrome. */}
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
              aria-haspopup="menu"
              aria-expanded={acctOpen}
              aria-label="Account menu"
              title="Account"
              onClick={() => setAcctOpen((o) => !o)}
            >
              {avatarNum
                ? <img src={`/avatars/${avatarNum.padStart(2, '0')}.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
                : firstName.charAt(0).toUpperCase()}
            </button>
            {acctOpen && (
              <div className="qd-pop qd-rail__acctpop" role="menu">
                <button type="button" role="menuitem" className="qd-pop__item" onClick={() => navigate('profile')}>
                  Profile
                </button>
                <button type="button" role="menuitem" className="qd-pop__item" onClick={() => navigate('settings')}>
                  Settings
                </button>
                <button type="button" role="menuitem" className="qd-pop__item" onClick={() => { toggleTheme(); setAcctOpen(false); }}>
                  {theme === 'light' ? 'Dark theme' : 'Light theme'}
                </button>
                <button type="button" role="menuitem" className="qd-pop__item qd-pop__item--danger" onClick={logout}>Sign out</button>
              </div>
            )}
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
        {/* Home waits on the rebuilt feed; the two workspaces are live. */}
        {route === 'squad' && <main className="qd-home"><SquadPage /></main>}
        {route === 'interviews/dash' && <main className="qd-ivrhome"><InterviewsDashboard /></main>}
        {route === 'interviews/setup' && <main className="qd-ivrhome"><InterviewSetup /></main>}
        {route === 'interviews/report' && <main className="qd-ivrhome"><InterviewReport /></main>}
        {route === 'interviews/drive' && <main className="qd-home"><ContestsPage /></main>}
        {route === 'practice' && <main className="qd-prhome"><PracticeHome /></main>}
        {route === 'practice/drill' && <main className="qd-prhome"><DrillPage /></main>}
        {route === 'practice/incident' && <main className="qd-prhome"><IncidentRoom /></main>}
        {route === 'practice/postmortem' && <main className="qd-prhome"><PostmortemPage /></main>}
        {route === 'practice/record' && <main className="qd-prhome"><RecordPage /></main>}
        {route === 'launchpad' && <main className="qd-home"><LaunchpadPage /></main>}
        {route === 'profile' && <main className="qd-home"><ProfilePage /></main>}
        {route === 'settings' && <main className="qd-home"><SettingsPage /></main>}
        {route === 'app' && <Home />}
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
