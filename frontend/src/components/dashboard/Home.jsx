import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import './home.css';

// Home — the bento sheet: pitch-black canvas, borderless charcoal cards, the
// top three (score, streak with the manual freeze, next steps), the week
// chart, today's plan tasks, the plan ring, the real-world puzzle, private
// wins, and the activity heatmap. Everything renders from the /home payload;
// anything without a real payload is not rendered — no filler, no sample data.

function authHeaders() {
  let token = null;
  try {
    token = localStorage.getItem('quadly:token');
  } catch {
    /* storage unavailable */
  }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` };
}

// Same-shell navigation: push the path and let the dashboard's popstate
// sync re-resolve the route.
function gotoRoute(path) {
  if (window.location.pathname !== path) window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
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

const CAT_ICON = {
  learn: 'code',
  interview: 'mics',
  network: 'squad',
  ship: 'launch',
  apply: 'target',
  drill: 'zap',
  build: 'code',
  read: 'syllabus',
};

/* A plan task as a short row: 40px circular icon, the title, and the right
   anchor — a minutes capsule, or the green check once it's verified. Rows are
   flat until the section that completes them is built — never a dead link. */
function MissionRow({ mission }) {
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
      <div className="qs-row__go qs-row__go--flat" title={mission.detail || mission.title}>{inner}</div>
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

// Frost button — the freeze's ice-blue pill, straight CSS (no component lib).
function FrostButton({ busy, onFreeze }) {
  return (
    <button type="button" disabled={busy} onClick={onFreeze} className="qs-frostbtn">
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
   drop weekly; a completed one reads as completed until the next drop
   (per-student, server-tracked). Standard black card with the white card
   peeking behind; the heading chip and CTAs are stark white. */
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
            <button type="button" className="qs-pulsecard__cta" onClick={() => gotoRoute('/app/practice/incident-week')}>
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

export default function Home() {
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [data, setData] = useState(null);
  const [freezeBusy, setFreezeBusy] = useState(false);
  const [freezeError, setFreezeError] = useState(null);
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
  const pulse = data?.pulse?.status === 'ok' ? data.pulse.data : null;

  const firstName = t?.name ? t.name.split(' ')[0] : '';
  const missions = t?.missions || [];
  const allDone = t && t.total > 0 && t.doneCount === t.total;
  const donePct = t && t.total > 0 ? Math.round((t.doneCount / t.total) * 100) : 0;
  const avatarNum = (t?.avatar || '').replace(/[^0-9]/g, '');
  // Next steps: the day's remaining tasks, in plan order — the first two
  // carry the card; anything more is the "+N more" line.
  const nextSteps = missions.filter((m) => !m.done).slice(0, 2);
  const moreSteps = Math.max(0, missions.filter((m) => !m.done).length - 2);

  return (
    <main className="qd-h qs-bento" aria-label="Home" ref={mainRef}>
      <header className="qs-greet">
        <div>
          <h1 className="qs-greet__title">
            {firstName ? `${helloFor(new Date().getHours())}, ${firstName}!` : 'Welcome back.'}
          </h1>
          <p className="qs-greet__date">{t?.label || ''}</p>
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
        {/* Left / centre zone — the top three, the week, today's plan. */}
        <div className="qs-zoneA">
          {/* The top row: the score in its original slim rectangle, the
              personal-best streak beside it, and next steps in the third. */}
          <div className="qs-actions">
            {t && (
              <div className="qs-act qs-act--missions" aria-label="Score — today’s missions">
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
              <div className="qs-act qs-act--best" aria-label="Your streak">
                <p className="qs-act__bestnum">
                  <span className="qs-act__flame" aria-hidden="true"><Icon name="flame" size={22} filled /></span>
                  {t.bestStreak ?? t.streak}
                </p>
                <p className="qs-act__label">highest streak</p>
              </div>
            )}
            <div className="qs-act qs-act--next" aria-label="Next steps">
              <p className="qs-act__label">Next steps</p>
              {nextSteps.length > 0 ? (
                <ul className="qs-act__next">
                  {nextSteps.map((m) => (
                    <li key={m.id}>{m.title}</li>
                  ))}
                  {moreSteps > 0 && <li className="is-more">+{moreSteps} more today</li>}
                </ul>
              ) : (
                <p className="qs-act__nextdone">{allDone ? 'All done for today.' : 'Your plan is warming up.'}</p>
              )}
            </div>
          </div>

          {t && t.activity && (
            <section className="qs-card" aria-label="This week">
              <header className="qs-card__head">
                <h3 className="qs-card__title">This week</h3>
                <span className="qs-card__meta">verified tasks a day</span>
              </header>
              <WeekChart activity={t.activity} todayDate={t.date} />
            </section>
          )}

          <section className="qs-card" aria-label="From your plan">
            <header className="qs-card__head">
              <h3 className="qs-card__title">From your plan</h3>
              <span className="qs-card__meta">{t?.plan ? `Day ${t.plan.dayNumber} of ${t.plan.totalDays} · ends ${fmtDay(t.plan.endsAt)}` : ''}</span>
            </header>

            {t && !t.hasPlan ? (
              <div className="qd-empty">
                <p className="qd-empty__title">Your plan is warming up.</p>
                <p className="qd-muted">
                  The day’s tasks are generated from your onboarding — reload in a
                  moment and they’ll be on your plate.
                </p>
                <button type="button" className="qs-cta" onClick={load}>
                  Reload
                </button>
              </div>
            ) : (
              <>
                <p className="qs-brief">
                  {t?.plan
                    ? `Day ${t.plan.dayNumber} of ${t.plan.totalDays} — ${t.plan.theme || 'today’s work'}. ${t.total} task${t.total === 1 ? '' : 's'} on your plate today.`
                    : `${t?.total ?? 0} task${t?.total === 1 ? '' : 's'} on your plate today.`}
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

        {/* Right rail — the plan ring, the puzzle, the private wins. */}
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
        <p className="qs-end__next">The next thing lands tomorrow, with new tasks.</p>
      </footer>
    </main>
  );
}
