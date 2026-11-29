import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../../lib/api.js';
import { Icon } from '../icons.jsx';
import TerminalSim from '../lessons/visuals/TerminalSim.jsx';
import './benches.css';

/* The practice benches: Labs, SOC Shift, Incident of the Week, Command
   Trainer. The server owns every answer and every score — these pages only
   render what /api/benches returns and never see the keys. */

function authHeaders() {
  let token = null;
  try {
    token = localStorage.getItem('quadly:token');
  } catch { /* storage unavailable */ }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` };
}

const DIFF_CLASS = { easy: 'bn-chip--easy', medium: 'bn-chip--medium', hard: 'bn-chip--hard' };

function Chip({ children, color }) {
  return <span className="bn-chip" style={color ? { color, borderColor: color + '55' } : undefined}>{children}</span>;
}

/* ================= Labs ================= */

export function LabsPage() {
  const [phase, setPhase] = useState('loading');
  const [labs, setLabs] = useState([]);
  const [filters, setFilters] = useState({ skill: '', difficulty: '' });
  const [run, setRun] = useState(null); // { lab, questions, runId }
  const [picks, setPicks] = useState([]);
  const [result, setResult] = useState(null);
  const [runs, setRuns] = useState([]);
  const [pathSteps, setPathSteps] = useState([]);
  const [thm, setThm] = useState(null); // the TryHackMe serial track
  const currentStepRef = useRef(null);

  const load = useCallback(async () => {
    setPhase('loading');
    try {
      const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
      const [res, mine, path, thmRes] = await Promise.all([
        apiFetch('/benches/labs' + (qs ? '?' + qs : ''), { headers: authHeaders() }),
        apiFetch('/benches/runs/mine', { headers: authHeaders() }).catch(() => null),
        apiFetch('/path', { headers: authHeaders() }).catch(() => null),
        apiFetch('/benches/thm', { headers: authHeaders() }).catch(() => null),
      ]);
      setLabs(res.labs);
      setRuns(mine?.runs || []);
      setPathSteps(path?.steps || []);
      setThm(thmRes && thmRes.ok ? thmRes : null);
      currentStepRef.current = path?.current?.id || null;
      setPhase('ready');
    } catch {
      setPhase('error');
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const markThm = async (key, done) => {
    try {
      const res = await apiFetch(`/benches/thm/${key}/done`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ done }) });
      setThm((t) => (t ? { ...t, doneCount: res.doneCount, track: t.track.map((x) => (x.key === key ? { ...x, done: res.done } : x)) } : t));
    } catch { /* the checkbox is honest next load */ }
  };

  const startLab = async (id) => {
    setPhase('loading');
    try {
      const res = await apiFetch(`/benches/labs/${id}/start`, { method: 'POST', headers: authHeaders() });
      setRun(res);
      setPicks([]);
      setResult(null);
      setPhase('ready');
    } catch {
      setPhase('error');
    }
  };

  const submitLab = async () => {
    setPhase('loading');
    try {
      const res = await apiFetch(`/benches/labs/${run.id}/submit`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ runId: run.runId, answers: picks }) });
      setResult(res);
      setPhase('ready');
      const mine = await apiFetch('/benches/runs/mine', { headers: authHeaders() }).catch(() => null);
      setRuns(mine?.runs || []);
    } catch {
      setPhase('error');
    }
  };

  if (phase === 'loading') return <main className="qd-h bn" aria-busy="true"><div className="skeleton" style={{ height: 300, borderRadius: 16 }} /></main>;
  if (phase === 'error') return <main className="qd-h bn"><div className="qd-center" role="alert"><h2 className="qd-h2">Couldn't load the labs</h2><button type="button" className="qd-btn qd-btn--primary" onClick={load}>Retry</button></div></main>;

  if (run) {
    const q = run.questions[Math.min(picks.length, run.questions.length - 1)];
    const done = picks.length === run.questions.length;
    return (
      <main className="qd-h bn" aria-label={`Lab: ${run.title}`}>
        <header className="bn-head"><h1 className="bn-head__title">{run.title}</h1><Chip color={null}><span className={DIFF_CLASS[run.difficulty]}>{run.difficulty}</span></Chip></header>
        <section className="bn-panel">
          <p className="bn-brief">{run.brief}</p>
          {run.email && (
            <div className="bn-mail">
              <p><b>From:</b> {run.email.fromName} &lt;{run.email.from}&gt;</p>
              <p><b>Subject:</b> {run.email.subject}</p>
              <hr />
              <p className="bn-mail__body">{run.email.body}</p>
              <div className="bn-headers">
                {Object.entries(run.email.headers || {}).map(([k, v]) => <p key={k}><span>{k}:</span> {v}</p>)}
              </div>
            </div>
          )}
          {run.logs && <div className="bn-logs">{run.logs.map((l, i) => <p key={i} className={l.includes('Failed') || l.includes('DROP') ? 'is-warn' : ''}>{l}</p>)}</div>}
          {run.cnf && <div className="bn-logs">{run.cnf.map((l, i) => <p key={i}>{l}</p>)}</div>}
        </section>
        {result ? (
          <section className="bn-panel">
            <h3 className="bn-panel__head">Score: {result.score}% — {result.correct}/{result.of} correct</h3>
            {result.review.map((r, i) => (
              <div key={i} className={`bn-review ${r.correct ? 'is-ok' : 'is-no'}`}>
                <p className="bn-review__q">{i + 1}. {r.q}</p>
                <p>{r.correct ? '✓' : `✗ You picked “${r.picked}” — correct: ${r.correctOption}`}</p>
                {r.why && <p className="bn-review__why">{r.why}</p>}
              </div>
            ))}
            <button type="button" className="qs-cta" onClick={() => { setRun(null); setResult(null); }}>Back to the labs</button>
          </section>
        ) : (
          <section className="bn-panel">
            {!done && (
              <>
                <h3 className="bn-panel__head">Question {picks.length + 1} of {run.questions.length}</h3>
                <p className="bn-brief">{q.q}</p>
                <div className="bn-opts">
                  {q.options.map((o) => (
                    <button key={o} type="button" className={`bn-opt${picks[picks.length] === o ? ' is-on' : ''}`} onClick={() => setPicks((p) => [...p.slice(0, picks.length), run.questions[picks.length].options.indexOf(o)])}>{o}</button>
                  ))}
                </div>
              </>
            )}
            {done && <button type="button" className="qs-cta" onClick={submitLab}>Submit for scoring →</button>}
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="qd-h bn" aria-label="Labs">
      <header className="bn-head">
        <div>
          <h1 className="bn-head__title">Labs</h1>
          <p className="bn-head__sub">The real rooms live on TryHackMe — here they are, in order. Play zone below runs here.</p>
        </div>
        <div className="bn-filters">
          <select value={filters.skill} onChange={(e) => setFilters((f) => ({ ...f, skill: e.target.value }))} aria-label="Topic">
            <option value="">All topics</option>
            <option value="phishing">Phishing</option>
            <option value="logs">Logs</option>
            <option value="cloud">Cloud</option>
          </select>
          <select value={filters.difficulty} onChange={(e) => setFilters((f) => ({ ...f, difficulty: e.target.value }))} aria-label="Difficulty">
            <option value="">All levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </header>

      {thm && (
        <section className="bn-panel">
          <h3 className="bn-panel__head">TryHackMe — the serial track <span className="bn-track__count">{thm.doneCount} of {thm.track.length} done</span></h3>
          <p className="bn-brief">Rooms you open on tryhackme.com — tick them here as you finish. In order, easy to job-ready.</p>
          <ol className="bn-thm">
            {thm.track.map((t) => (
              <li key={t.key} className={`bn-thm__row${t.done ? ' is-done' : ''}`}>
                <button
                  type="button"
                  className={`bn-thm__check${t.done ? ' is-done' : ''}`}
                  aria-label={t.done ? `Mark ${t.title} not done` : `Mark ${t.title} done`}
                  onClick={() => markThm(t.key, !t.done)}
                >
                  {t.done ? <Icon name="check" size={12} /> : t.n}
                </button>
                <span className="bn-thm__title">{t.title}</span>
                <span className="bn-thm__meta">{t.topic} · {t.difficulty}</span>
                {t.stepTag && pathSteps.some((s2) => s2.id === t.stepTag) && <Chip color={null}><span className="bn-chip--path">Part of your path</span></Chip>}
                <a className="bn-thm__open" href={t.url} target="_blank" rel="noreferrer">Open ↗</a>
              </li>
            ))}
          </ol>
        </section>
      )}

      <h3 className="bn-panel__head bn-zone">Play zone — quick cases that run right here</h3>
      <div className="bn-grid">
        {labs.map((l) => (
          <button key={l.id} type="button" className="bn-lab" onClick={() => startLab(l.id)}>
            <div className="bn-lab__top">
              <Chip color={null}><span className={DIFF_CLASS[l.difficulty]}>{l.difficulty}</span></Chip>
              {l.stepTag && pathSteps.some((s) => s.id === l.stepTag) && <Chip color={null}><span className="bn-chip--path">Part of your path</span></Chip>}
            </div>
            <h3 className="bn-lab__title">{l.title}</h3>
            <span className="bn-lab__meta">{l.skill} · {l.minutes} min · {l.type}</span>
          </button>
        ))}
      </div>
      {runs.length > 0 && (
        <section className="bn-panel">
          <h3 className="bn-panel__head">Your recent runs</h3>
          {runs.slice(-5).reverse().map((r, i) => (
            <p key={i} className="bn-run">{r.lab} — {r.status === 'done' ? `${r.score}%` : 'in progress'}</p>
          ))}
        </section>
      )}
    </main>
  );
}

/* ================= SOC Shift ================= */

export function SocShiftPage() {
  const goto = (path) => { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')); };
  const [shift, setShift] = useState(null); // {shiftId, alerts}
  const [idx, setIdx] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const [severity, setSeverity] = useState('medium');
  const [note, setNote] = useState('');
  const [invAnswer, setInvAnswer] = useState('');
  const [summary, setSummary] = useState(null);
  const [mine, setMine] = useState([]);
  const [phase, setPhase] = useState('idle'); // idle | running | summary
  const [error, setError] = useState(null);

  const start = async (difficulty) => {
    setPhase('loading');
    setError(null);
    try {
      const res = await apiFetch('/benches/soc/shift/start', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ difficulty: difficulty || undefined }) });
      setShift(res);
      setIdx(0);
      setVerdict(null);
      setSeverity('medium');
      setNote('');
      setPhase('running');
    } catch (err) {
      setError(err.message || 'Could not start the shift.');
      setPhase('idle');
    }
  };

  const answer = async (escalate = false, invAnswer = '') => {
    const alert = shift.alerts[idx];
    try {
      const res = await apiFetch(`/benches/soc/shift/${shift.shiftId}/answer`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ alertId: alert.id, verdict: verdict || 'tp', severity, note, escalated: escalate, answer: invAnswer || undefined }) });
      if (idx < shift.alerts.length - 1) {
        setIdx(idx + 1);
        setVerdict(null);
        setSeverity('medium');
        setNote('');
        setInvAnswer('');
      } else {
        const fin = await apiFetch(`/benches/soc/shift/${shift.shiftId}/finish`, { method: 'POST', headers: authHeaders() });
        setSummary(fin);
        setPhase('summary');
        const mine = await apiFetch('/benches/soc/shifts/mine', { headers: authHeaders() }).catch(() => null);
        setMine(mine?.shifts || []);
      }
    } catch (err) {
      setError(err.message || 'Could not record the call.');
    }
  };

  if (phase === 'summary' && summary) {
    return (
      <main className="qd-h bn" aria-label="Shift review">
        <header className="bn-head"><h1 className="bn-head__title">Shift done.</h1><Chip>{summary.correct}/{summary.of} correct · {summary.score}% · {summary.minutes} min</Chip></header>
        <section className="bn-panel">
          <h3 className="bn-panel__head">Every call, reviewed</h3>
          {summary.perAlert.map((a, i) => (
            <div key={i} className={`bn-review ${a.correct ? 'is-ok' : 'is-no'}`}>
              <p className="bn-review__q">{i + 1}. {a.title}</p>
              <p>{a.correct ? '✓ True/False called right' : `✗ You said ${a.mine ? a.mine.verdict.toUpperCase() : 'no call'} — it was ${a.verdict.toUpperCase()}`}</p>
              <p className="bn-review__why">{a.explanation}</p>
            </div>
          ))}
          <button type="button" className="qs-cta" onClick={() => { setPhase('idle'); setSummary(null); }}>Back to the shift board</button>
        </section>
      </main>
    );
  }

  if (phase === 'running' && shift) {
    const alert = shift.alerts[idx];
    return (
      <main className="qd-h bn" aria-label="SOC Shift">
        <header className="bn-head"><h1 className="bn-head__title">SOC Shift</h1><Chip>{idx + 1} of {shift.alerts.length}</Chip></header>
        <div className="bn-shift">
          <aside className="bn-shift__queue" aria-label="Alert queue">
            {shift.alerts.map((a, i) => (
              <button key={a.id} type="button" className={`bn-queue__item${i === idx ? ' is-now' : ''}`}>{a.title}</button>
            ))}
          </aside>
          <section className="bn-shift__evidence" aria-label="Evidence">
            <h3 className="bn-panel__head">{alert.title}</h3>
            {alert.evidence.logs && <div className="bn-logs">{alert.evidence.logs.map((l, i) => <p key={i}>{l}</p>)}</div>}
            {alert.evidence.email && (
              <div className="bn-mail">
                <p><b>From:</b> {alert.evidence.email.from}</p>
                <p><b>Subject:</b> {alert.evidence.email.subject}</p>
                {alert.evidence.email.clicks && <p><b>Activity:</b> {alert.evidence.email.clicks}</p>}
              </div>
            )}
          </section>
          <aside className="bn-shift__decide" aria-label="Your call">
            {alert.action && (
              <div className="bn-investigate">
                <p className="bn-investigate__prompt">{alert.action.prompt}</p>
                <input
                  className="bn-note"
                  value={invAnswer}
                  placeholder="From the evidence…"
                  onChange={(e) => setInvAnswer(e.target.value)}
                  aria-label="Investigation answer"
                />
              </div>
            )}
            <button type="button" className={`bn-verdict${verdict === 'tp' ? ' is-on' : ''}`} onClick={() => setVerdict('tp')}>True positive</button>
            <button type="button" className={`bn-verdict${verdict === 'fp' ? ' is-on' : ''}`} onClick={() => setVerdict('fp')}>False positive</button>
            <select value={severity} onChange={(e) => setSeverity(e.target.value)} aria-label="Severity">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
            </select>
            <textarea className="bn-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Short note (optional)" maxLength={300} rows={3} />
            <button type="button" className="qs-cta" disabled={!verdict || (Boolean(alert.action) && !invAnswer.trim())} onClick={() => answer(false, invAnswer.trim())}>{idx < shift.alerts.length - 1 ? 'Log the call →' : 'Finish the shift'}</button>
            <button type="button" className="bn-ghostbtn" disabled={!verdict || (Boolean(alert.action) && !invAnswer.trim())} onClick={() => answer(true, invAnswer.trim())}>Escalate instead</button>
            {error && <p className="bn-error" role="alert">{error}</p>}
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main className="qd-h bn" aria-label="SOC Shift">
      <header className="bn-head">
        <div>
          <h1 className="bn-head__title">SOC Shift</h1>
          <p className="bn-head__sub">A queue of 8-10 alerts. Read the evidence, make the call. 20-30 minutes.</p>
        </div>
      </header>

      <section className="bn-panel">
        <h3 className="bn-panel__head">What is a SOC shift?</h3>
        <p className="bn-brief">
          SOC means <b>defending</b> — you sit on the wall and watch. A shift is your
          stint on duty: alerts arrive one by one, and for each you read the evidence,
          decide <b>real attack or false alarm</b>, grade how bad it is, and write down why.
          Miss one real attack and someone pays; cry wolf on everything and nobody trusts you.
          That judgement, repeated calmly, is the whole job.
        </p>
        <p className="bn-brief">
          On the Attacker (Pentest) path? This bench teaches you what the other side looks
          like — knowing the defender's queue makes your attacks smarter. If you'd rather
          switch lanes, you can —{' '}
          <button type="button" className="bn-linkbtn" onClick={() => goto('/app/learn/choose-path')}>change your path here</button>.
        </p>
        <h3 className="bn-panel__head">Start a shift</h3>
        <div className="bn-opts">
          <button type="button" className="bn-opt" onClick={() => start(null)}>Mixed queue — starts easy, climbs</button>
          <button type="button" className="bn-opt" onClick={() => start(1)}>Easy</button>
          <button type="button" className="bn-opt" onClick={() => start(2)}>Medium</button>
          <button type="button" className="bn-opt" onClick={() => start(3)}>Hard</button>
        </div>
        {error && <p className="bn-error" role="alert">{error}</p>}
      </section>
      {mine.length > 0 && (
        <section className="bn-panel">
          <h3 className="bn-panel__head">Your shifts</h3>
          {mine.slice(-5).reverse().map((s, i) => (
            <p key={i} className="bn-run">{new Date(s.startedAt).toLocaleDateString('en-IN')} — {s.alerts} alerts{s.score !== null ? ` · ${s.score}%` : ' · unfinished'}</p>
          ))}
        </section>
      )}
    </main>
  );
}

/* ================= Incident of the Week ================= */

export function IncidentPage() {
  const [phase, setPhase] = useState('loading');
  const [current, setCurrent] = useState(null);
  const [picks, setPicks] = useState([]);
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [past, setPast] = useState([]);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setPhase('loading');
    try {
      const [cur, list] = await Promise.all([
        apiFetch('/benches/incidents/current', { headers: authHeaders() }),
        apiFetch('/benches/incidents', { headers: authHeaders() }).catch(() => null),
      ]);
      setCurrent(cur);
      setPicks([]);
      setResult(null);
      setPast(list?.incidents || []);
      setPhase('ready');
    } catch (err) {
      setError(err.message);
      setPhase('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    setPhase('loading');
    try {
      const res = await apiFetch(`/benches/incidents/${current.incident.id}/verdict`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ answers: picks, note }) });
      setResult(res);
      setPhase('ready');
    } catch (err) {
      setError(err.message);
      setPhase('ready');
    }
  };

  if (phase === 'loading') return <main className="qd-h bn" aria-busy="true"><div className="skeleton" style={{ height: 300, borderRadius: 16 }} /></main>;
  if (phase === 'error') return <main className="qd-h bn"><div className="qd-center" role="alert"><h2 className="qd-h2">Couldn't load the case</h2><button type="button" className="qd-btn qd-btn--primary" onClick={load}>Retry</button></div></main>;

  const inc = current.incident;
  const answered = picks.length === inc.questions.length;

  return (
    <main className="qd-h bn" aria-label="Incident of the Week">
      <header className="bn-head">
        <div>
          <h1 className="bn-head__title">Incident of the Week</h1>
          <p className="bn-head__sub">{inc.week} · one case, from real events, told in our own words.</p>
        </div>
      </header>

      <section className="bn-panel">
        <h3 className="bn-panel__head">{inc.title}</h3>
        <p className="bn-brief">{inc.story}</p>
        <h4 className="bn-timeline__head">Timeline</h4>
        <ol className="bn-timeline">
          {inc.timeline.map((t, i) => <li key={i}>{t}</li>)}
        </ol>
        <h4 className="bn-timeline__head">Artefacts</h4>
        <div className="bn-artifacts">
          {inc.artifacts.map((a, i) => (
            <div key={i} className="bn-artifact">
              <p className="bn-artifact__title">{a.title}</p>
              {a.body.split('\n').map((l, li) => <p key={li} className={a.kind === 'log' ? 'is-log' : ''}>{l}</p>)}
            </div>
          ))}
        </div>
      </section>

      {result ? (
        <section className="bn-panel">
          <h3 className="bn-panel__head">Your verdict scored {result.score}%</h3>
          {result.review.map((r, i) => (
            <div key={i} className={`bn-review ${r.correct ? 'is-ok' : 'is-no'}`}>
              <p className="bn-review__q">{i + 1}. {r.q}</p>
              <p>{r.correct ? '✓' : `✗ You said “${r.picked}” — it was: ${r.correctOption}`}</p>
              {r.why && <p className="bn-review__why">{r.why}</p>}
            </div>
          ))}
          <h3 className="bn-panel__head">What really happened</h3>
          <p className="bn-brief">{result.reveal}</p>
          <p className="bn-sources">Sources: {result.sources.join(' · ')}</p>
          <button type="button" className="qs-cta" onClick={load}>Back to the case board</button>
        </section>
      ) : current.solved ? (
        <section className="bn-panel">
          <h3 className="bn-panel__head">You already filed a verdict on this case.</h3>
          <button type="button" className="qs-cta" onClick={load}>Re-read the case</button>
        </section>
      ) : (
        <section className="bn-panel">
          <h3 className="bn-panel__head">Your verdict</h3>
          {inc.questions.map((q, qi) => (
            <div key={qi} className="bn-q">
              <p className="bn-brief">{qi + 1}. {q.q}</p>
              <div className="bn-opts">
                {q.options.map((o) => (
                  <button key={o} type="button" className={`bn-opt${picks[qi] === q.options.indexOf(o) ? ' is-on' : ''}`} onClick={() => setPicks((p) => { const n = [...p]; n[qi] = q.options.indexOf(o); return n; })}>{o}</button>
                ))}
              </div>
            </div>
          ))}
          <textarea className="bn-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything you'd add to the incident record (optional)" rows={2} maxLength={400} />
          <button type="button" className="qs-cta" disabled={!answered} onClick={submit}>{answered ? 'File the verdict →' : `Answer all ${inc.questions.length} questions`}</button>
          {error && <p className="bn-error" role="alert">{error}</p>}
        </section>
      )}

      {past.length > 0 && (
        <section className="bn-panel">
          <h3 className="bn-panel__head">Case board</h3>
          {past.map((p) => (
            <p key={p.id} className="bn-run">{p.week} — {p.title} {p.solved ? `· your verdict: ${p.score}%` : '· unsolved'}</p>
          ))}
        </section>
      )}
    </main>
  );
}

/* ================= Command Trainer ================= */

export function CommandTrainerPage() {
  const [phase, setPhase] = useState('idle'); // idle | running | done
  const [set, setSet] = useState(null); // { drills }
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState(null); // {ok, hint}
  const [results, setResults] = useState([]); // {id, ok, ms}
  const [weak, setWeak] = useState([]);
  const startedRef = useRef(null);
  const [error, setError] = useState(null);

  const start = async () => {
    setPhase('loading');
    try {
      const res = await apiFetch('/benches/drills/session', { headers: authHeaders() });
      setSet(res);
      setIdx(0);
      setResults([]);
      setFeedback(null);
      startedRef.current = Date.now();
      setPhase('running');
    } catch (err) {
      setError(err.message);
    }
  };

  const check = async (input) => {
    const drill = set.drills[idx];
    const ms = Date.now() - (startedRef.current || Date.now());
    try {
      const res = await apiFetch('/benches/drills/check', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ drillId: drill.id, input, ms }) });
      setFeedback({ ok: res.ok, hint: res.hint });
      setResults((r) => [...r, { id: drill.id, ok: res.ok, ms }]);
      if (res.ok) {
        setTimeout(() => {
          setFeedback(null);
          if (idx < set.drills.length - 1) { setIdx(idx + 1); startedRef.current = Date.now(); }
          else finish();
        }, res.ok ? 650 : 1400);
      }
      return res;
    } catch (err) {
      setError(err.message);
      return { ok: false };
    }
  };

  const finish = async () => {
    const weak = await apiFetch('/benches/drills/weak', { headers: authHeaders() }).catch(() => null);
    setWeak(weak?.weak || []);
    setPhase('done');
  };

  if (phase === 'running' && set) {
    const drill = set.drills[idx];
    const elapsedMin = ((Date.now() - (results[0]?.ms ? 0 : Date.now())) / 60000);
    void elapsedMin;
    return (
      <main className="qd-h bn" aria-label="Command Trainer">
        <header className="bn-head"><h1 className="bn-head__title">Command Trainer</h1><Chip>{idx + 1} of {set.drills.length} · 3 min</Chip></header>
        <section className="bn-panel">
          <p className="bn-brief bn-brief--task">{drill.task}</p>
          <TerminalSim tasks={[drill.task]} />
          {feedback && (
            <p className={`bn-drill__feedback ${feedback.ok ? 'is-ok' : 'is-no'}`}>
              {feedback.ok ? '✓ Exact.' : `✗ Not it. ${feedback.hint || ''}`}
            </p>
          )}
          <p className="bn-hintline">Type in the terminal above and press Enter. The server checks the command.</p>
          {error && <p className="bn-error" role="alert">{error}</p>}
        </section>
      </main>
    );
  }

  if (phase === 'done') {
    const correct = results.filter((r) => r.ok).length;
    const avg = results.length ? Math.round(results.reduce((n, r) => n + r.ms, 0) / results.length / 100) / 10 : 0;
    return (
      <main className="qd-h bn" aria-label="Trainer summary">
        <header className="bn-head"><h1 className="bn-head__title">Drill done.</h1><Chip>{correct}/{results.length} · avg {avg}s per command</Chip></header>
        <section className="bn-panel">
          <h3 className="bn-panel__head">Weak commands — they'll come back first</h3>
          {weak.length === 0 && <p className="bn-brief">Nothing weak. The keyboard is yours.</p>}
          {weak.map((w) => (
            <p key={w.id} className="bn-run">{w.task} — {w.misses} misses · {w.hits} hits</p>
          ))}
          <button type="button" className="qs-cta" onClick={() => setPhase('idle')}>Back to the trainer</button>
        </section>
      </main>
    );
  }

  return (
    <main className="qd-h bn" aria-label="Command Trainer">
      <header className="bn-head">
        <div>
          <h1 className="bn-head__title">Command Trainer</h1>
          <p className="bn-head__sub">A 3-minute drill. A task appears — you type the command. Safe fake terminal, real habits.</p>
        </div>
      </header>
      <section className="bn-panel">
        <h3 className="bn-panel__head">Start the drill</h3>
        <button type="button" className="qs-cta" onClick={start}>3 minutes — go →</button>
        {error && <p className="bn-error" role="alert">{error}</p>}
      </section>
    </main>
  );
}

/* ================= Practice overview ================= */

export function PracticeHome({ goto }) {
  const benches = [
    { title: 'Labs', sub: 'Small cases, server-checked', to: 'practice/labs', icon: 'code' },
    { title: 'SOC Shift', sub: 'A queue of alerts, your calls', to: 'practice/soc-shift', icon: 'incident' },
    { title: 'Incident of the Week', sub: 'A real case, your verdict', to: 'practice/incident-week', icon: 'postmortem' },
    { title: 'Command Trainer', sub: 'Three minutes of typing', to: 'practice/command-writer', icon: 'zap' },
  ];
  return (
    <main className="qd-h bn" aria-label="Practice">
      <header className="bn-head">
        <div>
          <h1 className="bn-head__title">Practice</h1>
          <p className="bn-head__sub">Four benches. Always open — the path just tells you when to visit.</p>
        </div>
      </header>
      <div className="bn-grid">
        {benches.map((b) => (
          <button key={b.to} type="button" className="bn-lab" onClick={() => goto('/app/' + b.to)}>
            <h3 className="bn-lab__title">{b.title}</h3>
            <span className="bn-lab__meta">{b.sub}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
