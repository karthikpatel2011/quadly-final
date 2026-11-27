import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import './launchpad.css';

// Launchpad — real internship starting points, from GET /api/launchpad
// (curated portals and boards in backend/data/launchpad.json). The API is
// honest about what this is: the doors, not live openings — Quadly does not
// scrape. Every link opens the official careers site in a new tab.

function authHeaders() {
  let token = null;
  try {
    token = localStorage.getItem('quadly:token');
  } catch {
    /* storage unavailable */
  }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` };
}

function ResourceRow({ r }) {
  return (
    <li className="lp-row">
      <a className="lp-row__go" href={r.link} target="_blank" rel="noreferrer">
        <span className={`lp-row__ic${r.type === 'portal' ? ' lp-row__ic--portal' : ''}`}>
          <Icon name={r.type === 'portal' ? 'target' : 'hash'} size={18} />
        </span>
        <span className="lp-row__body">
          <span className="lp-row__title">{r.name}</span>
          {r.blurb && <span className="lp-row__meta">{r.blurb}</span>}
        </span>
        <span className="lp-row__badge">{r.type === 'portal' ? 'portal' : 'board'}</span>
        <Icon name="external" size={14} />
      </a>
    </li>
  );
}

export default function LaunchpadPage() {
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [data, setData] = useState(null);
  const ctrlRef = useRef(null);

  const load = useCallback(() => {
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setPhase('loading');
    apiFetch('/launchpad', { headers: authHeaders(), signal: ctrl.signal })
      .then((res) => {
        if (ctrl.signal.aborted) return;
        setData(res);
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
  }, []);

  useEffect(() => {
    load();
    return () => ctrlRef.current?.abort();
  }, [load]);

  if (phase === 'error') {
    return (
      <main className="qd-home">
        <div className="qd-center" role="alert">
          <h1 className="qd-h2">Couldn’t load the Launchpad</h1>
          <p className="qd-muted">Check your connection and try again.</p>
          <button type="button" className="qd-btn qd-btn--primary" onClick={load}>
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (phase === 'loading') {
    return (
      <main className="qd-home" aria-busy="true" aria-label="Launchpad">
        <div className="skeleton" style={{ width: 240, height: 30, margin: '10px 0 20px' }} />
        <div className="skeleton qs-card" style={{ height: 260 }} />
      </main>
    );
  }

  const resources = Array.isArray(data?.resources) ? data.resources : [];
  const portals = resources.filter((r) => r.type === 'portal');
  const boards = resources.filter((r) => r.type !== 'portal');

  return (
    <main className="qd-home lp" aria-label="Launchpad">
      <header className="lp__head">
        <h1 className="lp__title">Launchpad</h1>
        <p className="lp__sub">
          Real internships start at real doors — the official careers portals and
          boards, in one place. Openings change daily, so these stay current on
          their side; we keep the doors honest.
        </p>
        {data?.note && <p className="lp__note">{data.note}</p>}
      </header>

      {resources.length === 0 ? (
        <section className="qs-card">
          <p className="qs-card__text">
            The curated list is being prepared — check back shortly.
          </p>
        </section>
      ) : (
        <div className="lp__grid">
          {portals.length > 0 && (
            <section className="qs-card" aria-label="Company portals">
              <header className="qs-card__head">
                <h2 className="qs-card__title">Company portals</h2>
                <span className="qs-card__meta">apply on the official site</span>
              </header>
              <ul className="lp-rows">
                {portals.map((r) => <ResourceRow key={r.id} r={r} />)}
              </ul>
            </section>
          )}
          {boards.length > 0 && (
            <section className="qs-card" aria-label="Boards and aggregators">
              <header className="qs-card__head">
                <h2 className="qs-card__title">Boards and aggregators</h2>
                <span className="qs-card__meta">many openings in one place</span>
              </header>
              <ul className="lp-rows">
                {boards.map((r) => <ResourceRow key={r.id} r={r} />)}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
