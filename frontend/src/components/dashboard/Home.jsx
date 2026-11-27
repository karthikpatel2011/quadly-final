import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Client as Styletron } from 'styletron-engine-monolithic';
import { Provider as StyletronProvider } from 'styletron-react';
// baseui's root barrel ships the theming engine (BaseProvider, createTheme,
// useStyletron) — the working layer of this baseui@next build in this repo.
// The component subpaths ship broken CJS interop under Vite, so primitives
// are plain elements styled with useStyletron + the --qs-* bento tokens.
import { BaseProvider, createTheme, useStyletron } from 'baseui';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import gotoRoute from './nav.js';
import './home.css';

// Home — the bento sheet, per the provided design system: pitch-black canvas,
// borderless charcoal cards, a KPI row, the striped-capsule week chart with
// the gradient active bar and glass tooltip, a radial plan ring with the
// stark core, pill-row feeds, and the layered drill hero with the one stark
// CTA. Nothing renders without a real payload behind it.

const styletron = new Styletron();
const baseWebTheme = createTheme({
  primitives: {
    primaryFontFamily: "'Inter', system-ui, sans-serif",
    primary: '#2825c2',
    accent: '#7c79f2',
    positive: '#22c55e',
    background: 'transparent',
    backgroundAlt: 'transparent',
  },
});

function authHeaders() {
  let token = null;
  try {
    token = localStorage.getItem('quadly:token');
  } catch {
    /* storage unavailable */
  }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` };
}

function helloFor(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Up late';
}

// "24 Nov" — the short UTC date used across plan captions.
function fmtDay(iso) {
  if (!iso || !Number.isFinite(Date.parse(iso))) return '';
  return new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

// Category → the workspace where the task is actually done. Categories with
// no built home yet (ship, apply) render as plain rows — never a dead link.
const MISSION_DEST = {
  learn: '/app/practice',
  ship: '/app/practice',
  interview: '/app/interviews',
  network: '/app/squad',
};

const CAT_ICON = {
  learn: 'code',
  interview: 'mics',
  network: 'squad',
  ship: 'launch',
  apply: 'target',
};

/* A work order as a short row: 40px circular icon, the title, and the right
   anchor — a minutes capsule, or the green check once it's verified. Kept
   deliberately short; the detail sentence lives in the row's tooltip. */
function MissionRow({ mission }) {
  const dest = MISSION_DEST[mission.category];
  const inner = (
    <>
      <span className={`qs-row__ic qs-row__ic--${mission.category}`}><Icon name={CAT_ICON[mission.category] || 'code'} size={18} /></span>
      <span className="qs-row__body">
        <span className="qs-row__title">{mission.title}</span>
      </span>
      {mission.done ? (
        <span className="qs-row__check"><Icon name="check" size={14} /></span>
      ) : (
        <span className="qs-row__badge">{mission.minutes ? `${mission.minutes}m` : mission.categoryLabel}</span>
      )}
    </>
  );
  return (
    <li className={`qs-row${mission.done ? ' is-done' : ''}`}>
      {dest ? (
        <button type="button" className="qs-row__go" onClick={() => gotoRoute(dest)} title={mission.detail || mission.title}>
          {inner}
        </button>
      ) : (
        <div className="qs-row__go qs-row__go--flat" title={mission.detail || mission.title}>{inner}</div>
      )}
    </li>
  );
}

// The streak flame — filled, lit, hoverable. Hover (or focus) flickers it
// and shows the honest streak facts in a glass tooltip.
function StreakBadge({ streak, freezesLeft }) {
  const lit = streak > 0;
  return (
    <div
      className={`qs-streak${lit ? ' is-lit' : ''}`}
      tabIndex={0}
      aria-label={lit
        ? `${streak}-day streak, kept by finished work. ${freezesLeft} weekly freeze${freezesLeft === 1 ? '' : 's'} left.`
        : 'No streak yet — finish one task today to light it.'}
    >
      <span className="qs-streak__flame" aria-hidden="true">
        <Icon name="flame" size={18} filled />
      </span>
      <span className="qs-streak__num">{streak}</span>
      <span className="qs-streak__label">{lit ? 'day streak' : 'one task lights it'}</span>
      <span className="qs-streak__tip" role="tooltip">
        {lit
          ? `Kept by finished work · ${freezesLeft} weekly freeze${freezesLeft === 1 ? '' : 's'} left`
          : 'Finish one verified task today to light it.'}
      </span>
    </div>
  );
}

// Frost button — a real Styletron component (useStyletron from baseui's
// engine) in the freeze's ice-blue family, reading the theme's CSS variables.
function FrostButton({ busy, onFreeze }) {
  const [css] = useStyletron();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onFreeze}
      className={css({
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        background: 'var(--hm-frost-tint)',
        color: 'var(--hm-frost-ink)',
        border: '1px solid var(--hm-frost-border)',
        borderRadius: '999px',
        fontWeight: 600,
        fontSize: '12.5px',
        fontFamily: 'inherit',
        padding: '8px 14px',
        cursor: busy ? 'wait' : 'pointer',
        opacity: busy ? 0.6 : 1,
        ':hover': { background: 'var(--hm-frost-border)' },
        ':focus-visible': { outline: '2px solid var(--hm-frost)', outlineOffset: '2px' },
      })}
    >
      <Icon name="snowflake" size={13} /> {busy ? 'Freezing…' : 'Freeze today'}
    </button>
  );
}

// Manual streak freeze — frost blue, one every 7 days, only on days with no
// verified work yet. Rules live in POST /api/dashboard/freeze, never here.
function FreezeControl({ frozenToday, canFreeze, countedToday, busy, error, onFreeze }) {
  if (frozenToday) {
    return (
      <span className="qs-freeze qs-freeze--on">
        <Icon name="snowflake" size={13} /> Frozen today — streak safe
      </span>
    );
  }
  if (countedToday) return null; // work already counts; a freeze would do nothing
  if (canFreeze) {
    return (
      <>
        <FrostButton busy={busy} onFreeze={onFreeze} />
        {error && <span className="qs-freeze__error" role="alert">{error}</span>}
      </>
    );
  }
  return (
    <span className="qs-freeze qs-freeze--off">
      <Icon name="snowflake" size={13} /> One freeze every 7 days
    </span>
  );
}

/* The week chart — seven capsule bars, Mon–Sun. Inactive bars are striped
   tracks; today carries the cobalt-to-lavender gradient; hovering a bar
   spawns the glass popover. Heights come from real counts only. */
function WeekChart({ activity, todayDate }) {
  const dayMs = 86_400_000;
  const endMs = Number.isFinite(Date.parse(todayDate)) ? Date.parse(todayDate) : Date.now();
  const mondayOffset = (new Date(endMs).getUTCDay() + 6) % 7;
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const ms = endMs - (mondayOffset - i) * dayMs;
    const key = new Date(ms).toISOString().slice(0, 10);
    days.push({
      key,
      label: labels[i],
      n: activity?.[key] || 0,
      isToday: key === todayDate,
      isFuture: ms > endMs,
    });
  }
  const maxN = Math.max(1, ...days.map((d) => d.n));
  const barH = (n) => Math.max(22, Math.round(22 + (n / maxN) * 86));

  return (
    <div className="qs-week" role="img" aria-label={`Verified tasks this week: ${days.map((d) => `${d.label} ${d.n}`).join(', ')}.`}>
      {days.map((d) => (
        <div key={d.key} className={`qs-week__col${d.isToday ? ' is-active' : ''}`}>
          <div
            className={`qs-week__bar${d.isToday ? ' is-active' : ''}${d.isFuture ? ' is-future' : ''}`}
            style={{ height: barH(d.isFuture ? 0 : d.n) }}
          >
            <span className="qs-week__tip" role="tooltip">
              {d.label} — {d.n} verified {d.n === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          <span className="qs-week__label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* The plan ring — the same circle as always: the percent inside is the
   plan's day-count progress, and below it, only "Day X of Y". */
function PlanRing({ plan }) {
  const pct = Math.min(100, Math.round(((plan.dayNumber || 1) / (plan.totalDays || 60)) * 100));
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <div className="qs-ring" role="img" aria-label={`Day ${plan.dayNumber} of ${plan.totalDays} — ${pct}% through your plan.`}>
      <div className="qs-ring__disc">
        <svg viewBox="0 0 100 100" className="qs-ring__svg">
          <defs>
            <linearGradient id="qs-ring-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2825C2" />
              <stop offset="65%" stopColor="#7C79F2" />
              <stop offset="100%" stopColor="#E8E7FF" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={r} className="qs-ring__track" />
          <circle
            cx="50"
            cy="50"
            r={r}
            className="qs-ring__fill"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
          />
        </svg>
        <div className="qs-ring__core"><b>{pct}%</b></div>
      </div>
      <p className="qs-ring__caption">
        Day {plan.dayNumber} of {plan.totalDays}
      </p>
    </div>
  );
}

/* Real-world puzzle — a compact card that is always visible. Fresh puzzles
   drop Friday and Saturday; a completed one reads as completed until the
   next drop (per-student, server-tracked). Standard black card with the
   white card peeking behind; the heading chip and CTAs are stark white. */
function PulseCard({ pulse, onDone }) {
  const [stage, setStage] = useState(pulse.done ? 'done' : 'intro'); // intro | guess | done
  const [pick, setPick] = useState(null);
  const when = pulse.fresh
    ? 'Today'
    : new Date(`${pulse.date}T00:00:00Z`).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    });
  // The next drop is the coming Saturday — puzzles rotate weekly now.
  const nextDrop = pulse.nextDrop
    ? new Date(pulse.nextDrop).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    : (() => {
      const now = new Date();
      const toSat = ((6 - now.getUTCDay() + 7) % 7) || 7;
      return new Date(now.getTime() + toSat * 86_400_000)
        .toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    })();

  const choose = (o) => {
    setPick(o);
    setStage('done');
    onDone?.();
  };

  return (
    <section className="qs-pulsecard" aria-label="Real-world puzzle">
      <div className="qs-pulsecard__card">
        <div className="qs-pulsecard__chips">
          <span className="qs-pulsecard__tag">Real-world puzzle</span>
          <span className="qs-pulsecard__date">#{pulse.puzzleNo}</span>
          <span className="qs-pulsecard__date">{when}</span>
          {pulse.done && stage === 'done' && <span className="qs-pulsecard__donebadge">Completed</span>}
        </div>
        <h3 className="qs-pulsecard__title">{pulse.headline}</h3>

        {stage === 'intro' && (
          <>
            <p className="qs-pulsecard__story">{pulse.story}</p>
            {pulse.clues && pulse.clues.length > 0 && (
              <p className="qs-pulsecard__clues">Clues: {pulse.clues.join(' · ')}</p>
            )}
            <button type="button" className="qs-pulsecard__cta" onClick={() => setStage('guess')}>
              What could it be?
            </button>
          </>
        )}

        {stage === 'guess' && (
          <div className="qs-pulsecard__options">
            {pulse.options.map((o) => (
              <button
                key={o.text}
                type="button"
                className="qs-pulsecard__opt"
                onClick={() => choose(o)}
              >
                {o.text}
              </button>
            ))}
          </div>
        )}

        {stage === 'done' && (
          <div className="qs-pulsecard__done">
            {pick ? (
              <>
                <p className="qs-pulsecard__verdict">
                  {pick.correct ? 'Exactly right.' : 'Good guess — here’s what it was.'}
                </p>
                <p className="qs-pulsecard__answer">{pulse.answer}</p>
                {pulse.whatChanged && (
                  <p className="qs-pulsecard__changed"><b>After:</b> {pulse.whatChanged}</p>
                )}
                {pulse.sourceUrl && (
                  <a className="qs-pulsecard__src" href={pulse.sourceUrl} target="_blank" rel="noreferrer">
                    Read the postmortem
                  </a>
                )}
              </>
            ) : (
              <p className="qs-pulsecard__nextin">Completed — the next puzzle drops {nextDrop}.</p>
            )}
            <button type="button" className="qs-pulsecard__cta" onClick={() => gotoRoute('/app/practice/incident')}>
              Try the fix
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* Activity heatmap — verified tasks per day, the last 13 weeks, Mon–Sun.
   Levels come from real counts only; future days stay dim. */
function Heatmap({ activity, todayDate }) {
  const dayMs = 86_400_000;
  const endMs = Number.isFinite(Date.parse(todayDate)) ? Date.parse(todayDate) : Date.now();
  const mondayOffset = (new Date(endMs).getUTCDay() + 6) % 7;
  const start = endMs - mondayOffset * dayMs - 12 * 7 * dayMs;
  const weeks = [];
  for (let w = 0; w < 13; w += 1) {
    const col = [];
    for (let d = 0; d < 7; d += 1) {
      const ms = start + (w * 7 + d) * dayMs;
      const key = new Date(ms).toISOString().slice(0, 10);
      col.push({ key, n: activity?.[key] || 0, isToday: key === todayDate, isFuture: ms > endMs });
    }
    weeks.push(col);
  }
  const verifiedDays = Object.values(activity || {}).filter((n) => n > 0).length;
  const levelClass = (n) => (n >= 3 ? ' is-l3' : n === 2 ? ' is-l2' : n === 1 ? ' is-l1' : '');

  return (
    <section className="qs-card" aria-label="Activity heatmap">
      <header className="qs-card__head">
        <h3 className="qs-card__title">Activity</h3>
        <span className="qs-card__meta">{verifiedDays} verified {verifiedDays === 1 ? 'day' : 'days'} in the last 13 weeks</span>
      </header>
      <div
        className="qs-heat__grid"
        role="img"
        aria-label={`Activity heatmap — ${verifiedDays} days with verified work in the last 13 weeks.`}
      >
        {weeks.map((col, wi) => (
          <div className="qs-heat__col" key={wi}>
            {col.map((c) => (
              <span
                key={c.key}
                className={`qs-heat__cell${levelClass(c.n)}${c.isToday ? ' is-today' : ''}${c.isFuture ? ' is-future' : ''}`}
                title={`${c.key}${c.n ? ` — ${c.n} verified task${c.n === 1 ? '' : 's'}` : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="qs-heat__legend" aria-hidden="true">
        <span>less</span>
        <span className="qs-heat__cell" />
        <span className={`qs-heat__cell${levelClass(1)}`} />
        <span className={`qs-heat__cell${levelClass(2)}`} />
        <span className={`qs-heat__cell${levelClass(3)}`} />
        <span>more</span>
      </div>
    </section>
  );
}

/* Ask AI — the Circle-to-Ask mentor, wired to the real endpoint
 * (POST /api/dashboard/ask: 30 questions a day, student profile and today's
 * plan in context, deterministic advisor when no LLM key is configured).
 * The buddy (art/ask-ai-buddy.svg) fronts the button and the dialog.
 */
function AskAiPanel({ open, onClose }) {
  const [phase, setPhase] = useState('idle'); // idle | loading
  const [chat, setChat] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    apiFetch('/dashboard', { headers: authHeaders() })
      .then((res) => setChat((res.chat || []).slice(-6)))
      .catch(() => { /* history is nice-to-have; asking still works */ });
  }, [open]);

  const send = () => {
    const message = text.trim().slice(0, 500);
    if (!message || phase === 'loading') return;
    setPhase('loading');
    setError(null);
    apiFetch('/dashboard/ask', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ message }),
    })
      .then((res) => {
        setPhase('idle');
        setText('');
        setChat((res.chat || []).slice(-6));
      })
      .catch((err) => {
        setPhase('idle');
        setError(err.message || 'Could not ask — try again.');
      });
  };

  if (!open) return null;
  return (
    <div className="qs-ask__overlay" role="dialog" aria-modal="true" aria-label="Ask AI">
      <button type="button" className="qs-ask__outside" aria-label="Close" onClick={onClose} />
      <div className="qs-ask__card">
        <header className="qs-ask__head">
          <img className="qs-ask__buddy" src="/art/ask-ai-buddy.svg" alt="" />
          <div>
            <h3 className="qs-ask__title">Ask AI</h3>
            <p className="qs-ask__sub">Your Quadly mentor — your profile and today’s plan in context.</p>
          </div>
          <button type="button" className="qs-ask__close" aria-label="Close" onClick={onClose}>✕</button>
        </header>
        <div className="qs-ask__log">
          {chat.length === 0 && (
            <p className="qs-ask__empty">Ask anything about your plan, interviews, or today’s work.</p>
          )}
          {chat.map((m, i) => (
            <p key={i} className={`qs-ask__msg${m.role === 'user' ? ' qs-ask__msg--user' : ''}`}>{m.text}</p>
          ))}
          {phase === 'loading' && <p className="qs-ask__msg qs-ask__msg--typing">Thinking…</p>}
        </div>
        {error && <p className="qs-ask__error" role="alert">{error}</p>}
        <div className="qs-ask__form">
          <input
            className="qs-ask__input"
            value={text}
            maxLength={500}
            placeholder="Type your question…"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
          />
          <button type="button" className="qs-ask__send" onClick={send} disabled={phase === 'loading' || !text.trim()}>
            Ask
          </button>
        </div>
        <p className="qs-ask__note">30 questions a day · Enter to send</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [data, setData] = useState(null);
  const [freezeBusy, setFreezeBusy] = useState(false);
  const [freezeError, setFreezeError] = useState(null);
  const [askOpen, setAskOpen] = useState(false);
  const ctrlRef = useRef(null);
  const mainRef = useRef(null);

  const load = useCallback(() => {
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setPhase('loading');
    apiFetch('/home', { headers: authHeaders(), signal: ctrl.signal })
      .then((home) => {
        if (ctrl.signal.aborted) return;
        setData(home);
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

  // The one motion moment: the bento settles in. Never under reduced motion.
  useEffect(() => {
    if (phase !== 'ready' || !mainRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.qs-greet', { y: 14, autoAlpha: 0, duration: 0.4 })
        .from('.qs-zoneA > *, .qs-zoneB > *', { y: 20, autoAlpha: 0, duration: 0.45, stagger: 0.06 }, '-=0.2');
    }, mainRef);
    return () => ctx.revert();
  }, [phase]);

  const freezeToday = useCallback(() => {
    setFreezeBusy(true);
    setFreezeError(null);
    apiFetch('/dashboard/freeze', { method: 'POST', headers: authHeaders() })
      .then(() => {
        setFreezeBusy(false);
        load(); // re-fetch the honest state — the engine recomputes the streak
      })
      .catch((err) => {
        setFreezeBusy(false);
        if (err.message.includes('401') || /Not signed in/i.test(err.message)) {
          window.location.assign('/join');
          return;
        }
        setFreezeError(err.message || 'Could not freeze — try again.');
      });
  }, [load]);

  // Completing the puzzle is recorded once per drop; the card already shows
  // the solved state locally, the server keeps it honest for next visit.
  const markPuzzleDone = useCallback((instance) => {
    apiFetch('/dashboard/puzzle-done', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ instance }),
    }).catch(() => { /* already solved locally; the server catches up */ });
  }, []);


  if (phase === 'error') {
    return (
      <main className="qd-h">
        <div className="qd-center" role="alert">
          <h2 className="qd-h2">Couldn’t load your home feed</h2>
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
      <main className="qd-h" aria-busy="true" aria-label="Home">
        <div className="skeleton" style={{ width: 280, height: 30, margin: '26px 0 18px' }} />
        <div className="qs-grid">
          <div className="qs-zoneA" aria-hidden="true">
            <div className="skeleton qs-card" style={{ height: 108 }} />
            <div className="skeleton qs-card" style={{ height: 180 }} />
          </div>
          <div className="qs-zoneB" aria-hidden="true">
            <div className="skeleton qs-card" style={{ height: 200 }} />
            <div className="skeleton qs-card" style={{ height: 150 }} />
          </div>
        </div>
      </main>
    );
  }

  const today = data?.today;
  const t = today?.status === 'ok' ? today.data : null;
  const wins = data?.wins?.status === 'ok' ? data.wins.data.items : [];
  const squad = data?.squad?.status === 'ok' ? data.squad.data : null;

  const firstName = t?.name ? t.name.split(' ')[0] : '';
  const missions = t?.missions || [];
  const allDone = t && t.total > 0 && t.doneCount === t.total;
  const donePct = t && t.total > 0 ? Math.round((t.doneCount / t.total) * 100) : 0;
  const squadInfo = squad?.squad || null;
  const squadDone = squadInfo ? squadInfo.members.filter((m) => m.doneToday).length : 0;
  const avatarNum = (t?.avatar || '').replace(/[^0-9]/g, '');
  const pulse = data?.pulse?.status === 'ok' ? data.pulse.data : null;
  // Hired at the company? The manager hands out work only after the student
  // joins (the Workspace first-day flow) — before that, Home says so.
  const joined = t?.companyJoined === true;
  const companyName = t?.company || null;
  // The personal best: the busiest verified day on record (activity is a
  // day → completed-tasks count, straight from the done-map).
  const highestDay = t?.activity
    ? Math.max(0, ...Object.values(t.activity))
    : 0;

  return (
    <StyletronProvider value={styletron}>
      <BaseProvider theme={baseWebTheme}>
        <main className="qd-h qs-bento" aria-label="Home" ref={mainRef}>
          <AskAiPanel open={askOpen} onClose={() => setAskOpen(false)} />
          <header className="qs-greet">
            <div>
              <h1 className="qs-greet__title">
                {firstName ? `${helloFor(new Date().getHours())}, ${firstName}!` : 'Welcome back.'}
              </h1>
              <p className="qs-greet__date">{data?.label || ''}</p>
            </div>
            <div className="qs-greet__side">
              {avatarNum > 0 && (
                <img className="qs-greet__photo" src={`/avatars/${avatarNum.padStart(2, '0')}.webp`} alt="" />
              )}
              {t && <StreakBadge streak={t.streak} freezesLeft={t.freezesLeft ?? 1} />}
              {t && (
                <FreezeControl
                  frozenToday={t.frozenToday}
                  canFreeze={t.canFreeze}
                  countedToday={(t.doneCount || 0) > 0}
                  busy={freezeBusy}
                  error={freezeError}
                  onFreeze={freezeToday}
                />
              )}
            </div>
          </header>

          <div className="qs-grid">
            {/* Left / centre zone — KPIs, the chart, the manager, the map. */}
            <div className="qs-zoneA">
              {/* The top row: the missions strip in its original slim
                  rectangle, the personal-best streak beside it, and the
                  black Ask AI card with the buddy. */}
              <div className="qs-actions">
                {t && (
                  <div className="qs-act qs-act--missions" aria-label="Today’s missions">
                    <div className="qs-act__countwrap">
                      <p className="qs-act__count">
                        {t.doneCount}<span className="qs-act__count-dim"> / {t.total}</span>
                      </p>
                      <p className="qs-act__label">missions today</p>
                    </div>
                    <div className="qs-act__bar" aria-hidden="true">
                      <div className={`qs-act__barfill${allDone ? ' is-done' : ''}`} style={{ width: `${donePct}%` }} />
                    </div>
                  </div>
                )}
                {t && (
                  <div className="qs-act qs-act--best" aria-label="Your highest streak">
                    <p className="qs-act__bestnum">
                      <span className="qs-act__flame" aria-hidden="true"><Icon name="flame" size={22} filled /></span>
                      {t.bestStreak ?? t.streak}
                    </p>
                    <p className="qs-act__label">highest streak</p>
                  </div>
                )}
                <button type="button" className="qs-act qs-act--ask" onClick={() => setAskOpen(true)}>
                  <img className="qs-act__art" src="/art/ask-ai-buddy.svg" alt="" />
                  <span className="qs-act__label">Ask AI</span>
                </button>
              </div>

              {t && t.activity && (
                <section className="qs-card" aria-label="This week at work">
                  <header className="qs-card__head">
                    <h3 className="qs-card__title">This week at work</h3>
                    <span className="qs-card__meta">verified tasks a day</span>
                  </header>
                  <WeekChart activity={t.activity} todayDate={t.date} />
                </section>
              )}

              <section className="qs-card" aria-label="From your manager">
                <header className="qs-card__head">
                  <h3 className="qs-card__title">From your manager</h3>
                  <span className="qs-card__meta">{joined && t?.plan ? `Day ${t.plan.dayNumber} of ${t.plan.totalDays} · ends ${fmtDay(t.plan.endsAt)}` : ''}</span>
                </header>

                {!joined ? (
                  <div className="qd-empty">
                    <p className="qd-empty__title">You didn’t join the company yet.</p>
                    <p className="qd-muted">
                      {companyName
                        ? `${companyName} is holding your desk. Join — the short interview, your company repo, VS Code, and your ID card — and your manager starts handing you the daily work.`
                        : 'A company is holding your desk. Join — the short interview, your company repo, VS Code, and your ID card — and your manager starts handing you the daily work.'}
                    </p>
                    <button type="button" className="qs-cta" onClick={() => gotoRoute('/app/practice')}>
                      Join the company
                    </button>
                  </div>
                ) : t && !t.hasPlan ? (
                  <div className="qd-empty">
                    <p className="qd-empty__title">Your plan is eight questions away.</p>
                    <p className="qd-muted">
                      One pass, about ninety seconds — a daily plan built around your time,
                      your window, and the date that matters.
                    </p>
                    <button type="button" className="qs-cta" onClick={() => window.location.assign('/onboarding')}>
                      Build my plan
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="qs-brief">
                      {t?.plan
                        ? `Day ${t.plan.dayNumber} of ${t.plan.totalDays} — ${t.plan.theme}. ${t.total} task${t.total === 1 ? '' : 's'} on your plate today.`
                        : `${t.total} task${t.total === 1 ? '' : 's'} on your plate today.`}
                    </p>
                    <ul className="qs-rows">
                      {missions.map((m) => (
                        <MissionRow key={m.id} mission={m} />
                      ))}
                    </ul>
                    {t && t.total > 0 && (
                      <p className={`qs-state${allDone ? ' is-done' : ''}`}>
                        {allDone
                          ? 'All done for today — the streak is kept by finished work.'
                          : `${t.minutesLeft} minutes of honest work left today.`}
                      </p>
                    )}
                  </>
                )}
              </section>

              {t && t.activity && <Heatmap activity={t.activity} todayDate={t.date} />}
            </div>

            {/* Right rail — the plan ring, the drill hero, the feeds. */}
            <div className="qs-zoneB">
              {t?.plan && (
                <section className="qs-card" aria-label="Your plan">
                  <header className="qs-card__head">
                    <h3 className="qs-card__title">Your plan</h3>
                  </header>
                  <PlanRing plan={t.plan} />
                </section>
              )}

              {pulse && (
                <PulseCard
                  pulse={pulse}
                  onDone={() => markPuzzleDone(pulse.instanceId)}
                />
              )}

              <section className={`qs-card${squad && squadInfo ? '' : ' qs-squad-pitch'}`} aria-label="Squad">
                {squad && squadInfo ? (
                  <>
                    <div className="qs-squad__faces" aria-label="Squad members">
                      {squadInfo.members.map((m) => (
                        <span
                          key={m.email}
                          className={`qs-squad__face${m.doneToday ? ' is-done' : ''}${m.isMe ? ' is-me' : ''}`}
                          title={`${m.name}${m.isMe ? ' (you)' : ''}${m.doneToday ? ' — done today' : ''}`}
                        >
                          <img src={`/avatars/${String(m.avatar || '01').padStart(2, '0')}.webp`} alt="" />
                        </span>
                      ))}
                    </div>
                    <header className="qs-card__head">
                      <h3 className="qs-card__title">{squadInfo.name}</h3>
                      <span className="qs-card__meta">{squadDone} of {squadInfo.members.length} done</span>
                    </header>
                    <p className="qs-card__text">
                      2 to 5 friends keeping each other on track — one shared streak,
                      gentle nudges, quiet hours respected.
                    </p>
                    <ul className="qs-rows">
                      <li className="qs-row">
                        <span className="qs-row__ic qs-row__ic--network"><Icon name="squad" size={18} /></span>
                        <span className="qs-row__body">
                          <span className="qs-row__title">Open your squad</span>
                          <span className="qs-row__meta">{squadInfo.members.length} of {squadInfo.maxMembers} — {squadDone === squadInfo.members.length ? 'everyone finished today.' : 'one nudge, gently, keeps it honest.'}</span>
                        </span>
                        <button type="button" className="qs-row__hit" onClick={() => gotoRoute('/app/squad')} aria-label="Open your squad">
                          <Icon name="chevron" size={16} />
                        </button>
                      </li>
                    </ul>
                  </>
                ) : (
                  <>
                    <div className="qs-squad__faces" aria-hidden="true">
                      {['03', '11', '18', '26', '34'].map((n) => (
                        <span key={n} className="qs-squad__face">
                          <img src={`/avatars/${n}.webp`} alt="" />
                        </span>
                      ))}
                    </div>
                    <header className="qs-card__head">
                      <h3 className="qs-card__title">Squad</h3>
                    </header>
                    <p className="qs-card__text">
                      2 to 5 friends keeping each other on track — one shared streak,
                      gentle nudges, quiet hours respected.
                    </p>
                    <button type="button" className="qs-link" onClick={() => gotoRoute('/app/squad')}>
                      Create or join
                    </button>
                  </>
                )}
              </section>

              {wins.length > 0 && (
                <section className="qs-card" aria-label="Private wins">
                  <header className="qs-card__head">
                    <h3 className="qs-card__title">Private wins</h3>
                  </header>
                  <ul className="qs-rows">
                    {wins.map((w) => (
                      <li key={w.id} className="qs-row">
                        <span className="qs-row__ic qs-row__ic--ok"><Icon name="check" size={16} /></span>
                        <span className="qs-row__body">
                          <span className="qs-row__meta">{w.text}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="qs-card__caption">From your verified results — only you see these.</p>
                </section>
              )}
            </div>
          </div>

          <footer className="qs-end" aria-label="Caught up">
            <p className="qs-end__title">{allDone ? 'That’s the day done.' : 'You’re caught up.'}</p>
            <p className="qs-end__next">The next thing lands tomorrow, with three new tasks.</p>
          </footer>
        </main>
      </BaseProvider>
    </StyletronProvider>
  );
}
