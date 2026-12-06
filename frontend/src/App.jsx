import { useEffect, useState } from 'react';
import WaitlistPage from './components/waitlist/WaitlistPage.jsx';
import WaitlistAdminPage from './components/waitlist/WaitlistAdminPage.jsx';
import './components/waitlist/waitlist.css';
import HeroSection from './components/sections/hero-section.jsx';
import WorkflowSection from './components/sections/workflow-section.jsx';
import NarrativeSection from './components/sections/narrative-section.jsx';
import SaveHoursSection from './components/sections/save-hours-section.jsx';
import ShowcaseSection from './components/sections/showcase-section.jsx';
import BackedCtaSection from './components/sections/backed-cta-section.jsx';
import FooterSection from './components/sections/footer-section.jsx';
import JoinPage from './components/join/JoinPage.jsx';
import IncidentScreen from './components/incident/IncidentScreen.jsx';
import ResultPage from './components/incident/ResultPage.jsx';
import AdminApp from './components/admin/AdminApp.jsx';
import LegalPage from './components/legal/LegalPage.jsx';
import AmbassadorProgram from './components/ambassador/AmbassadorProgram.jsx';
import CareerPage from './components/careers/CareerPage.jsx';
import OnboardingFlow from './components/onboarding/OnboardingFlow.jsx';
import SharedRecordPage from './components/sharedrecord/SharedRecordPage.jsx';
import FeaturesPage from './components/marketing/FeaturesPage.jsx';
import SquadsPage from './components/marketing/SquadsPage.jsx';
import ContactPage from './components/marketing/ContactPage.jsx';
import BlogPage from './components/marketing/BlogPage.jsx';
import KitPage from './components/kit/KitPage.jsx';

const SECTIONS = [
  ['hero', HeroSection],
  ['workflow', WorkflowSection],
  ['narrative', NarrativeSection],
  ['save-hours', SaveHoursSection],
  ['showcase', ShowcaseSection],
  ['backed-cta', BackedCtaSection],
  ['footer', FooterSection],
];

// Clean-path routing (no #hashtags): "/app", "/join", "/onboarding", "/admin",
// "/ambassadors", "/privacy", "/terms", "/careers". Anything else renders
// the landing sections. Vite serves index.html for deep links in dev;
// production hosts need the standard SPA fallback rewrite.
function pageFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '').replace(/^\//, '');
  return path || 'home';
}

// The full Quadly product (landing, join, app, admin, marketing pages).
// Kept verbatim behind the WAITLIST_ONLY gate — the pre-launch App below
// decides which shell runs.
// The pre-launch face: the existing landing page, its login/dashboard
// buttons swapped for Join-waitlist ones. The form itself lives at /join.
function Landing({ waitlist = false }) {
  return (
    <>
      {SECTIONS.map(([name, Section]) =>
        name === 'hero' ? <HeroSection key={name} waitlist={waitlist} /> : <Section key={name} />,
      )}
    </>
  );
}

function PlatformApp() {
  const [page, setPage] = useState(pageFromLocation);

  useEffect(() => {
    const sync = () => {
      setPage(pageFromLocation());
      window.scrollTo(0, 0);
    };
    // Same-origin "/..." links navigate without a full reload.
    const onClick = (e) => {
      if (!(e.target instanceof Element)) return;
      const link = e.target.closest('a[href^="/"]');
      if (!link || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const href = link.getAttribute('href');
      if (href !== window.location.pathname) {
        window.history.pushState({}, '', href);
        sync();
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    document.addEventListener('click', onClick);
    window.addEventListener('popstate', sync);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const joinInvite = /^join\/([A-Z0-9]{6})$/i.exec(page);
  if (joinInvite) {
    return <JoinPage inviteCode={joinInvite[1].toUpperCase()} />;
  }

  if (page === 'join') {
    return <JoinPage />;
  }

  // The student product: readiness map, daily missions, Circle-to-Ask.
  // Sub-routes (/app/plan, /app/practice/…) render the same dashboard shell,
  // which resolves its own view from the path.
  if (page === 'kit') {
    return <KitPage />;
  }

  if (page === 'onboarding') {
    return <OnboardingFlow />;
  }

  // The nightly incident console — the student's home after onboarding.
  // Sub-routes fold into the console (deep links land on the same screen).
  if (page === 'app' || page.startsWith('app/')) {
    return <IncidentScreen />;
  }

  if (page === 'results') {
    return <ResultPage />;
  }

  if (page === 'admin') {
    return <AdminApp />;
  }

  // Legal pages: "/privacy" and "/terms" share one shell, content switched by kind.
  if (page === 'privacy' || page === 'terms') {
    return <LegalPage kind={page} />;
  }

  if (page === 'ambassadors') {
    return <AmbassadorProgram />;
  }

  if (page === 'careers') {
    return <CareerPage />;
  }

  // Marketing pages behind the landing nav — every hero link has a real
  // destination (AGENTS.md rule 8).
  if (page === 'features') {
    return <FeaturesPage />;
  }

  if (page === 'squads') {
    return <SquadsPage />;
  }

  if (page === 'contact') {
    return <ContactPage />;
  }

  // The top bar's Blog link.
  if (page === 'blog') {
    return <BlogPage />;
  }

  // Public read-only work record: /shared-record/<token> — no sign-in.
  const sharedRecord = /^shared-record\/([a-f0-9]{16,})$/.exec(page);
  if (sharedRecord) {
    return <SharedRecordPage token={sharedRecord[1]} />;
  }

  // Dev QA mode: http://localhost:5173/?section=<name> renders one section only.
  const only = new URLSearchParams(window.location.search).get('section');
  const list = only ? SECTIONS.filter(([name]) => name === only) : SECTIONS;

  return list.map(([name, Section]) => <Section key={name} />);
}

// Pre-launch boot: the backend owns the single switch (WAITLIST_ONLY in
// backend/.env, surfaced at /api/health). While true — the default — the
// only public surface is the waitlist (plus the secret admin route); no
// login, signup, or product page exists anywhere in the UI. If the health
// check fails we fail closed: the waitlist stays up, the platform stays
// hidden.
function Splash() {
  return <div className="wl-splash">QUADLY</div>;
}

export default function App() {
  const [mode, setMode] = useState(null); // null = still asking the backend

  useEffect(() => {
    let alive = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    fetch('/api/health', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('health failed'))))
      .then((h) => {
        if (alive) setMode(h.waitlistOnly ? 'waitlist' : 'platform');
      })
      .catch(() => {
        if (alive) setMode('waitlist');
      })
      .finally(() => clearTimeout(timer));
    return () => {
      alive = false;
      ctrl.abort();
      clearTimeout(timer);
    };
  }, []);

  if (mode === null) return <Splash />;
  if (mode === 'waitlist') {
    const path = pageFromLocation();
    if (path === 'quadly-admin') return <WaitlistAdminPage />;
    if (path === 'join') return <WaitlistPage />;
    return <Landing waitlist />;
  }
  return <PlatformApp />;
}
