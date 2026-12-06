import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import Logo from '../Logo.jsx';
import AiPanel from './AiPanel.jsx';
import {
  Briefing, Dashboards, Logs, Deploys, TeamChat, Runbook, CustomerApp, Files,
} from './IncidentCenter.jsx';
import './incident.css';

/* The nightly incident console — shown after onboarding and every night.
   Top bar (title, severity, countdown, avatar) · left rail (8 tabs, unopened
   dots) · center (the active tab) · right (the capped AI) · bottom bar (run
   checks, submit). Every tab open and clue view is tracked on the server. */

const TABS = [
  { id: 'briefing', label: 'Briefing' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'logs', label: 'Logs' },
  { id: 'deploys', label: 'Deploy history' },
  { id: 'chat', label: 'Team chat' },
  { id: 'runbook', label: 'Runbook' },
  { id: 'checkout', label: 'Customer app' },
  { id: 'files', label: 'Files' },
];

function TabIcon({ id }) {
  const p = {
    briefing: 'M4 5h11M4 9h11M4 13h7M4 17h9',
    dashboard: 'M4 19V9M10 19V5M16 19v-6M21 19H3',
    logs: 'M4 6h16M4 10h16M4 14h10M4 18h13',
    deploys: 'M12 3v10M8 9l4 4 4-4M5 17h14M5 21h14',
    chat: 'M4 5h16v10H9l-5 4V5z',
    runbook: 'M12 6c-1.5-1.5-3.6-2-8-2v14c4.4 0 6.5.5 8 2 1.5-1.5 3.6-2 8-2V4c-4.4 0-6.5.5-8 2zM12 6v14',
    checkout: 'M6 6h15l-2 8H8L6 3H3M9 20a1 1 0 100-2 1 1 0 000 2zM18 20a1 1 0 100-2 1 1 0 000 2z',
    files: 'M4 4h6l2 3h8v13H4V4z',
  }[id] || '';
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={p} />
    </svg>
  );
}

function fmt(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export default function IncidentScreen() {
  const [data, setData] = useState(null); // { incident, night, serverTime }
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errMsg, setErrMsg] = useState('');
  const [tab, setTab] = useState('briefing');
  const [aiCollapsed, setAiCollapsed] = useState(false);
  const [appliedFiles, setAppliedFiles] = useState({});
  const [checks, setChecks] = useState(null); // { results, ranAt }
  const [checksOpen, setChecksOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const [offline, setOffline] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [clockOffset, setClockOffset] = useState(0);
  const seenTabs = useRef(new Set());
  const seenClues = useRef(new Set());
  const queue = useRef([]);
  const email = useMemo(() => {
    try { return localStorage.getItem('quadly:email') || ''; } catch { return ''; }
  }, []);
  const avatar = (email[0] || '?').toUpperCase();

  // ---- load tonight ----
  const load = useCallback(() => {
    setStatus('loading');
    apiFetch('/incident/tonight')
      .then((res) => {
        setData(res);
        setAppliedFiles(res.night.appliedFiles || {});
        setClockOffset(Date.parse(res.serverTime) - Date.now());
        setNow(Date.now());
        setStatus('ready');
        setOffline(false);
      })
      .catch((e) => {
        setErrMsg(e.message || 'Couldn’t load tonight’s incident.');
        setStatus('error');
      });
  }, []);

  useEffect(() => { load(); }, [load]);

  // ---- the countdown, driven by the server clock ----
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const closesMs = data ? Date.parse(data.night.closesAt) - (now + clockOffset) : 0;
  const locked = data?.night.locked || false;
  const expired = !locked && closesMs <= 0;

  // ---- tracking: tabs + clues, batched, best-effort ----
  const flush = useCallback(() => {
    if (queue.current.length === 0) return;
    const events = queue.current.splice(0, 40);
    apiFetch('/incident/track', { method: 'POST', body: JSON.stringify({ events }) })
      .then(() => setOffline(false))
      .catch(() => {
        queue.current.unshift(...events);
        setOffline(true);
      });
  }, []);

  useEffect(() => {
    const t = setInterval(flush, 2500);
    return () => { clearInterval(t); flush(); };
  }, [flush]);

  useEffect(() => {
    window.addEventListener('online', () => setOffline(false));
    window.addEventListener('offline', () => setOffline(true));
    return () => {
      window.removeEventListener('online', () => setOffline(false));
      window.removeEventListener('offline', () => setOffline(true));
    };
  }, []);

  function openTab(id) {
    setTab(id);
    if (data && !data.night.openedTabs[id] && !seenTabs.current.has(id)) {
      seenTabs.current.add(id);
      queue.current.push({ kind: 'tab', id });
      setData((d) => d && ({ ...d, night: { ...d.night, openedTabs: { ...d.night.openedTabs, [id]: new Date().toISOString() } } }));
    }
    flush();
  }

  // Clues: anything with [data-clue] that stays visible ~700ms counts as read.
  useEffect(() => {
    if (status !== 'ready' || locked) return undefined;
    const timer = new Map();
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const id = en.target.getAttribute('data-clue');
        if (!id) continue;
        if (en.isIntersecting && !seenClues.current.has(id)) {
          timer.set(id, setTimeout(() => {
            seenClues.current.add(id);
            queue.current.push({ kind: 'clue', id });
            setData((d) => d && ({ ...d, night: { ...d.night, viewedClues: { ...d.night.viewedClues, [id]: new Date().toISOString() } } }));
            flush();
          }, 700));
        } else if (!en.isIntersecting) {
          const t = timer.get(id);
          if (t) { clearTimeout(t); timer.delete(id); }
        }
      }
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-clue]').forEach((el) => io.observe(el));
    return () => { io.disconnect(); timer.forEach((t) => clearTimeout(t)); };
  }, [tab, status, locked, flush]);

  // ---- the clock runs out: auto-submit the current fix ----
  const autoRan = useRef(false);
  useEffect(() => {
    if (!data || locked || !expired || autoRan.current) return;
    autoRan.current = true;
    apiFetch('/incident/submit', { method: 'POST', body: JSON.stringify({ auto: true }) })
      .then(() => window.location.assign('/results'))
      .catch(() => setOffline(true));
  }, [data, locked, expired]);

  // ---- checks + submit ----
  async function runChecks() {
    setChecking(true);
    setChecksOpen(true);
    try {
      const res = await apiFetch('/incident/check', { method: 'POST', body: JSON.stringify({}) });
      setChecks(res);
      setOffline(false);
    } catch (e) {
      setChecks({ results: [], error: e.message });
      onNetError();
    } finally {
      setChecking(false);
    }
  }

  function onNetError() {
    setOffline(true);
  }

  async function submit() {
    setSubmitting(true);
    setSubmitErr('');
    try {
      await apiFetch('/incident/submit', { method: 'POST', body: JSON.stringify({ auto: false }) });
      window.location.assign('/results');
    } catch (e) {
      setSubmitErr(e.message);
      setSubmitting(false);
      onNetError();
    }
  }

  // ---- phone gate ----
  const [narrow, setNarrow] = useState(() => window.innerWidth < 1100);
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 1100);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  if (narrow) {
    return (
      <main className="inc-gate">
        <a className="inc-gate__brand" href="/"><Logo /></a>
        <div className="inc-gate__card">
          <h1 className="inc-gate__title">Tonight’s incident is on your laptop</h1>
          <p className="inc-gate__text">
            Incidents work best on a laptop — you’ll be reading logs, files and
            diffs side by side. You can still see the leaderboard and your
            profile from the landing page.
          </p>
          <a className="inc-btn inc-btn--ghost" href="/">Go to the landing page</a>
        </div>
      </main>
    );
  }

  if (status === 'loading') {
    return (
      <main className="inc inc--center" aria-busy="true">
        <span className="inc-spinner" aria-label="Loading tonight’s incident" />
        <p className="inc-loading__label">Opening tonight’s incident…</p>
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main className="inc inc--center">
        <div className="inc-error">
          <h1 className="inc-gate__title">The console didn’t open</h1>
          <p className="inc-gate__text">{errMsg}</p>
          <button type="button" className="inc-btn inc-btn--accent" onClick={load}>Try again</button>
        </div>
      </main>
    );
  }

  const { incident, night } = data;
  const timerClass = closesMs < 2 * 60000 ? ' is-red' : closesMs < 10 * 60000 ? ' is-amber' : '';
  const passedCount = checks?.results?.filter((r) => r.pass).length ?? 0;
  const view = {
    briefing: <Briefing incident={incident} />,
    dashboard: <Dashboards incident={incident} />,
    logs: <Logs incident={incident} />,
    deploys: <Deploys incident={incident} />,
    chat: <TeamChat incident={incident} />,
    runbook: <Runbook incident={incident} />,
    checkout: <CustomerApp incident={incident} />,
    files: <Files incident={incident} appliedFiles={appliedFiles} />,
  }[tab];

  if (locked) {
    return (
      <main className="inc inc--center">
        <div className="inc-locked">
          <p className="inc-label">Tonight’s incident</p>
          <h1 className="inc-gate__title">Closed — your fix is locked</h1>
          <p className="inc-gate__text">
            {night.result
              ? `You scored ${night.result.score} of ${night.result.of} on the hidden checks.`
              : 'The result is being finalised.'}
          </p>
          <a className="inc-btn inc-btn--accent" href="/results">Open the results</a>
        </div>
      </main>
    );
  }

  return (
    <main className="inc">
      <div className="inc-frame">
        {/* ---- top bar ---- */}
        <header className="inc-top">
          <a className="inc-top__brand" href="/" aria-label="Quadly home"><Logo /></a>
          <span className="inc-top__sep" aria-hidden="true" />
          <h1 className="inc-top__title">{incident.title}</h1>
          <span className="inc-badge">{incident.severity} · {incident.area}</span>
          <span className="inc-top__spacer" />
          <span className={`inc-timer${timerClass}`} aria-live="off">
            {expired ? 'Closed' : `Closes in ${fmt(closesMs)}`}
          </span>
          <span className="inc-avatar" aria-label={`Signed in as ${email}`}>{avatar}</span>
        </header>

        {/* ---- main: rail / center / AI ---- */}
        <div className="inc-main">
          <nav className="inc-rail" aria-label="Incident tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`inc-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`inc-panel-${t.id}`}
                className={`inc-rail__tab${tab === t.id ? ' is-on' : ''}`}
                onClick={() => openTab(t.id)}
              >
                <TabIcon id={t.id} />
                <span>{t.label}</span>
                {!night.openedTabs[t.id] && <span className="inc-rail__dot" aria-label="Not opened yet" />}
              </button>
            ))}
          </nav>

          <section
            className="inc-center"
            role="tabpanel"
            id={`inc-panel-${tab}`}
            aria-labelledby={`inc-tab-${tab}`}
          >
            {view}
          </section>

          <AiPanel
            email={email || 'student'}
            appliedFiles={appliedFiles}
            onApplied={setAppliedFiles}
            locked={locked}
            budget={night.ai}
            onOffline={setOffline}
            collapsed={aiCollapsed}
            onToggle={() => setAiCollapsed((c) => !c)}
          />
        </div>

        {/* ---- bottom bar ---- */}
        <footer className="inc-bottom">
          <div className="inc-bottom__left">
            <button type="button" className="inc-btn inc-btn--ghost" onClick={runChecks} disabled={checking}>
              {checking ? 'Running…' : 'Run checks'}
            </button>
            {checks && !checks.error && (
              <span className="inc-bottom__summary">
                Last run {new Date(checks.ranAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                {' — '}{passedCount} of {checks.results.length} passing
              </span>
            )}
          </div>
          <button type="button" className="inc-btn inc-btn--accent" onClick={() => setConfirmOpen(true)}>
            Submit fix
          </button>
        </footer>

        {/* ---- checks slide-up ---- */}
        {checksOpen && (
          <div className="inc-checkspanel" role="region" aria-label="Check results">
            <div className="inc-checkspanel__head">
              <h2>Visible checks</h2>
              <button type="button" className="inc-copybtn" onClick={() => setChecksOpen(false)} aria-label="Close checks">Close</button>
            </div>
            {checking && <p className="inc-empty">Running against your copy of the files…</p>}
            {checks?.error && <p className="inc-empty is-bad">{checks.error}</p>}
            {checks?.results?.map((r) => (
              <div key={r.id} className="inc-checkrow">
                <span className={`inc-checkrow__dot ${r.pass ? 'is-pass' : 'is-fail'}`} aria-hidden="true">
                  {r.pass ? '✓' : '✕'}
                </span>
                <span className="inc-checkrow__name">{r.name}</span>
                <span className={`inc-checkrow__state ${r.pass ? 'is-pass' : 'is-fail'}`}>{r.pass ? 'Pass' : 'Fail'}</span>
              </div>
            ))}
            {checks?.results && (
              <p className="inc-note">Hidden checks still run when you submit — these are the practice ones.</p>
            )}
          </div>
        )}

        {/* ---- submit confirmation ---- */}
        {confirmOpen && (
          <div className="inc-modal" role="dialog" aria-modal="true" aria-label="Submit fix">
            <div className="inc-modal__card">
              <h2 className="inc-modal__title">Submit now?</h2>
              <p className="inc-modal__text">
                Hidden checks will run and you can’t change your fix afterwards.
              </p>
              {submitErr && <p className="inc-modal__err" role="alert">{submitErr}</p>}
              <div className="inc-modal__actions">
                <button type="button" className="inc-btn inc-btn--ghost" onClick={() => setConfirmOpen(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="button" className="inc-btn inc-btn--accent" onClick={submit} disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit fix'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---- offline banner ---- */}
        {offline && (
          <div className="inc-offline" role="status">
            You’re offline — your work is saved on this device and will sync when the connection returns.
          </div>
        )}
      </div>
    </main>
  );
}
