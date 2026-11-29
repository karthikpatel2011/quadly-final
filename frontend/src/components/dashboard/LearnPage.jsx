import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import './learn.css';

/* The Path — Learn. 42 steps, six stages, a list not a calendar: finish one,
   the next unlocks. No days, no deadlines. The current step opens its
   interaction in place: the phishing quick win, the TryHackMe connect, the
   skill check (which tests you out of what you know), the lane choice, the
   tests (fail → short review → retry), and the lesson/lab/project marks. */

function authHeaders() {
  let token = null;
  try {
    token = localStorage.getItem('quadly:token');
  } catch {
    /* storage unavailable */
  }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` };
}

function gotoRoute(path) {
  if (window.location.pathname !== path) window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const KIND_LABEL = {
  setup: 'Setup', lesson: 'Lesson', lab: 'Lab', drill: 'Drill',
  test: 'Test', project: 'Project', shift: 'Shift', choice: 'Choice', milestone: 'Milestone',
};

const PHISH_MAILS = {
  a: { from: 'security@yourbank-verify.ru', subj: 'URGENT — verify your password now', body: 'Your account will be locked in 24 hours unless you confirm your password on our secure page.' },
  b: { from: 'no-reply@yourbank.com', subj: 'Your monthly statement is ready', body: 'Your statement for this month is available in the app. We never ask for your password by email.' },
};

/* The interaction body for the current step. Each one posts to the path
   engine and re-renders from the returned view — the server owns the rules. */
function StepBody({ step, view, onApplied, onError }) {
  const [busy, setBusy] = useState(false);
  const [thm, setThm] = useState('');
  const [phishPick, setPhishPick] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const [quiz, setQuiz] = useState(null); // {questions, need, picks, review, passed}
  const [track, setTrack] = useState(view.track);

  const post = useCallback(async (path, body) => {
    setBusy(true);
    onError(null);
    try {
      const res = await apiFetch(path, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body || {}) });
      onApplied(res);
      return res;
    } catch (err) {
      onError(err.message || 'Something went wrong — try again.');
      return null;
    } finally {
      setBusy(false);
    }
  }, [onApplied, onError]);

  // ---- the skill check / any test: fetch the bank, grade server-side ----
  const startQuiz = async () => {
    setBusy(true);
    onError(null);
    try {
      const res = await apiFetch(`/path/test/${step.id}`, { headers: authHeaders() });
      setQuiz({ questions: res.questions, need: res.need, picks: Array(res.questions.length).fill(-1), review: null });
    } catch (err) {
      onError(err.message || 'Could not load the test.');
    } finally {
      setBusy(false);
    }
  };

  const submitQuiz = async () => {
    const res = await post(`/path/test/${step.id}`, { picks: quiz.picks });
    if (!res) return;
    if (res.passed) {
      setQuiz(null); // the view re-rendered — the step is done
    } else {
      setQuiz((q) => ({ ...q, review: res.review, need: res.need })); // short review, retry stays open
    }
  };

  if (step.kind === 'choice') {
    return (
      <div className="lp-choice" role="radiogroup" aria-label="Choose your path">
        {['soc', 'pentest', 'cloud'].map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={track === t}
            className={`lp-track${track === t ? ' is-on' : ''}`}
            onClick={() => setTrack(t)}
          >
            <span className="lp-track__name">{view.stages && { soc: 'Defender (SOC)', pentest: 'Attacker (Pentest)', cloud: 'Cloud Security' }[t]}</span>
            <span className="lp-track__line">{{
              soc: 'You defend — logs, alerts, incidents, response.',
              pentest: 'You break things on purpose — web, recon, exploits.',
              cloud: 'You secure the cloud everything runs on.',
            }[t]}</span>
          </button>
        ))}
        <button type="button" className="qs-cta" disabled={!track || busy} onClick={() => post('/path/choose', { track })}>
          {busy ? 'Choosing…' : 'Lock in this path →'}
        </button>
      </div>
    );
  }

  if (step.id === 'connect-thm') {
    return (
      <div className="lp-connect">
        <label className="lp-connect__label" htmlFor="lp-thm">Your TryHackMe username</label>
        <div className="lp-connect__row">
          <input
            id="lp-thm"
            className="lp-connect__input"
            value={thm}
            maxLength={20}
            placeholder="tryhackme.com/p/… your username"
            onChange={(e) => setThm(e.target.value)}
          />
          <button type="button" className="qs-cta" disabled={busy || thm.trim().length < 3} onClick={() => post('/path/connect-thm', { username: thm.trim() })}>
            Connect
          </button>
        </div>
        <p className="lp-connect__note">Self-reported for now — the verified upgrade (Hack The Box token) lands later.</p>
      </div>
    );
  }

  if (step.id === 'spot-phish') {
    return (
      <div className="lp-phish">
        <div className="lp-phish__mails">
          {['a', 'b'].map((k) => (
            <button
              key={k}
              type="button"
              className={`lp-phish__mail${phishPick === k ? ' is-pick' : ''}`}
              onClick={() => setPhishPick(k)}
            >
              <span className="lp-phish__from">{PHISH_MAILS[k].from}</span>
              <span className="lp-phish__subj">{PHISH_MAILS[k].subj}</span>
              <span className="lp-phish__body">{PHISH_MAILS[k].body}</span>
            </button>
          ))}
        </div>
        {verdict && <p className={`lp-phish__verdict is-${verdict.correct ? 'right' : 'wrong'}`}>{verdict.text}</p>}
        <button
          type="button"
          className="qs-cta"
          disabled={!phishPick || busy}
          onClick={async () => {
            const res = await post('/path/phish', { pick: phishPick });
            if (res) setVerdict({ correct: res.correct, text: res.verdict });
          }}
        >
          {busy ? 'Checking…' : 'That’s the phish'}
        </button>
      </div>
    );
  }

  if (step.kind === 'test') {
    if (!quiz) {
      return (
        <div className="lp-teststart">
          <p className="lp-teststart__note">Multiple choice, graded on the server. Fail it and you get a short review — then retry straight away.</p>
          <button type="button" className="qs-cta" disabled={busy} onClick={startQuiz}>
            {busy ? 'Loading…' : 'Start the test'}
          </button>
        </div>
      );
    }
    return (
      <div className="lp-quiz">
        {quiz.questions.map((q, qi) => (
          <div key={qi} className="lp-quiz__q">
            <p className="lp-quiz__qt">{q.q}</p>
            <div className="lp-quiz__opts" role="radiogroup" aria-label={q.q}>
              {q.options.map((o, oi) => {
                const rev = quiz.review?.[qi];
                const state = !rev ? '' : (o === rev.correctOption ? ' is-right' : (o === rev.picked && !rev.correct ? ' is-wrong' : ''));
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={quiz.picks[qi] === oi}
                    className={`lp-quiz__opt${quiz.picks[qi] === oi ? ' is-on' : ''}${state}`}
                    onClick={() => setQuiz((qq) => ({ ...qq, picks: qq.picks.map((p, i) => (i === qi ? oi : p)) }))}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {quiz.review?.[qi] && !quiz.review[qi].correct && (
              <p className="lp-quiz__review">Correct: <b>{quiz.review[qi].correctOption}</b></p>
            )}
          </div>
        ))}
        {quiz.review && (
          <p className="lp-quiz__fail" role="alert">
            {quiz.review.filter((r) => r.correct).length}/{quiz.questions.length} — you needed {quiz.need}. Read the corrections above, then take it again.
          </p>
        )}
        <button type="button" className="qs-cta" disabled={busy || quiz.picks.some((p) => p < 0)} onClick={submitQuiz}>
          {busy ? 'Grading…' : (quiz.review ? 'Retry the test' : 'Submit answers')}
        </button>
      </div>
    );
  }

  // lessons, labs, drills, projects, shifts, milestones
  return (
    <div className="lp-do">
      {step.recommends && (
        <div className="lp-recommends">
          <span className="lp-recommends__label">Practice now:</span>
          {step.recommends.map((r) => (
            <button key={r.to} type="button" className="lp-recommends__chip" onClick={() => gotoRoute(r.to)}>
              {r.label} <Icon name="external" size={12} />
            </button>
          ))}
        </div>
      )}
      <button type="button" className="qs-cta" disabled={busy} onClick={() => post('/path/complete', { stepId: step.id })}>
        {busy ? 'Saving…' : 'Mark step done →'}
      </button>
      {step.kind === 'lesson' && (
        <p className="lp-do__note">The full lesson lands with the content pass — the step counts once you’ve worked through it.</p>
      )}
    </div>
  );
}

export default function LearnPage() {
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [view, setView] = useState(null);
  const [error, setError] = useState(null);
  const [openStep, setOpenStep] = useState(null); // a done step's id whose details are peeked

  const load = useCallback(async () => {
    setPhase('loading');
    setError(null);
    try {
      const res = await apiFetch('/path', { headers: authHeaders() });
      setView(res);
      setPhase('ready');
    } catch (err) {
      if (err.message.includes('401') || /Not signed in/i.test(err.message)) {
        window.location.assign('/join');
        return;
      }
      setPhase('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (phase === 'error') {
    return (
      <main className="qd-h lp" role="alert">
        <div className="qd-center">
          <h2 className="qd-h2">Couldn’t load the path</h2>
          <p className="qd-muted">Check your connection and try again.</p>
          <button type="button" className="qd-btn qd-btn--primary" onClick={load}>Retry</button>
        </div>
      </main>
    );
  }

  if (phase === 'loading' || !view) {
    return (
      <main className="qd-h lp" aria-busy="true" aria-label="The Path">
        <div className="skeleton" style={{ width: 260, height: 30, margin: '26px 0 18px' }} />
        <div className="skeleton lp-card" style={{ height: 320 }} />
      </main>
    );
  }

  const stepFor = (id) => view.steps.find((s) => s.id === id);
  const stages = view.stages.map((st) => ({ ...st, steps: view.steps.filter((s) => s.stage === st.id) })).filter((st) => st.steps.length > 0);
  const current = view.current;

  return (
    <main className="qd-h lp" aria-label="The Path">
      <header className="lp-head">
        <div>
          <h1 className="lp-head__title">The Path</h1>
          <p className="lp-head__sub">
            {view.finished
              ? 'Complete — every stage, all the way to placed.'
              : <>Finish one, the next unlocks. <b>No days, no deadlines.</b></>}
          </p>
        </div>
        <div className="lp-head__meter" aria-label={`Path progress: ${view.progress.done} of ${view.progress.total} steps`}>
          <span className="lp-head__num">{view.progress.done}<i>/{view.progress.total}</i></span>
          <div className="lp-head__bar" aria-hidden="true">
            <div className="lp-head__fill" style={{ width: `${view.progress.pct}%` }} />
          </div>
          <span className="lp-head__pct">{view.progress.pct}%</span>
        </div>
      </header>

      {view.recap && !view.finished && current && (
        <div className="lp-recap" role="status">
          <Icon name="arrow" size={14} />
          <p>
            Welcome back — you’re on <b>Step {current.n}: {current.title}</b>
            {view.lastDone ? <> · last finished: {view.lastDone}</> : null}. Pick up right here.
          </p>
        </div>
      )}

      {stages.map((st) => (
        <section key={st.id} className="lp-stage" aria-label={`Stage: ${st.name}`}>
          <header className="lp-stage__head">
            <h2 className="lp-stage__name">
              {st.name}
              {st.id === 's3' && view.laneName ? <span className="lp-stage__lane"> · {view.laneName}</span> : null}
            </h2>
            <span className="lp-stage__blurb">{st.blurb}</span>
          </header>
          <ol className="lp-steps">
            {st.steps.map((s) => {
              const isOpen = s.current || openStep === s.id;
              return (
                <li key={s.id} className={`lp-step${s.done ? ' is-done' : ''}${s.current ? ' is-current' : ''}${s.locked ? ' is-locked' : ''}`}>
                  <button
                    type="button"
                    className="lp-step__row"
                    aria-expanded={isOpen}
                    onClick={() => { if (s.done) setOpenStep(openStep === s.id ? null : s.id); }}
                  >
                    <span className="lp-step__no">{s.done ? <Icon name="check" size={13} /> : s.n}</span>
                    <span className="lp-step__title">
                      {s.title}
                      {s.testOut && <span className="lp-step__chip is-out">tested out</span>}
                      {s.done && !s.testOut && <span className="lp-step__chip">done</span>}
                      {s.locked && <Icon className="" name="lock" size={13} />}
                    </span>
                    <span className={`lp-step__kind${s.current ? ' is-now' : ''}`}>{s.current ? 'Continue' : KIND_LABEL[s.kind] || ''}</span>
                  </button>
                  {isOpen && !s.locked && (
                    <div className="lp-step__body">
                      <p className="lp-step__detail">{s.detail || (s.done ? 'Done — the next step is open.' : 'Work through it, then mark it done.')}</p>
                      {s.current
                        ? <StepBody step={s} view={view} onApplied={(res) => { if (res.steps) setView(res); }} onError={setError} />
                        : <p className="lp-step__fact">{s.testable ? 'Graded test — passed.' : 'Completed.'}</p>}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      {view.finished && (
        <footer className="lp-done" aria-label="Path complete">
          <p className="lp-done__title">Placed.</p>
          <p className="lp-done__sub">The whole path — setup to offer. The Practice benches stay open.</p>
        </footer>
      )}
      {error && <p className="lp-error" role="alert">{error}</p>}
    </main>
  );
}
