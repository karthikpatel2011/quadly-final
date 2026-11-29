import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import { Icon } from './icons.jsx';
import LessonBody, { hasLesson } from './lessons/ui.jsx';
import './learn.css';

/* The Path — Learn. One screen, one job: "where am I, and what's next?"
   A vertical list of steps under collapsible stages (only the current stage
   open), a big Continue card up top, and a step page per step: Learn, Do,
   Prove. No news, no puzzles, no streaks, no leaderboards — those live on
   Home and Practice. No days anywhere. */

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

/* ---- shared quiz: one question at a time, explanations after grading ---- */
function Quiz({ fetchPath, submitPath, onPass, onError }) {
  const [quiz, setQuiz] = useState(null); // {questions, need, picks, idx, review}
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    onError(null);
    try {
      const res = await apiFetch(fetchPath, { headers: authHeaders() });
      setQuiz({ questions: res.questions, need: res.need, picks: Array(res.questions.length).fill(-1), idx: 0, review: null });
    } catch (err) {
      onError(err.message || 'Could not load the questions.');
    } finally {
      setBusy(false);
    }
  };

  const pick = (qi, oi) => {
    setQuiz((q) => {
      const picks = [...q.picks];
      picks[qi] = oi;
      const next = qi < q.questions.length - 1 ? qi + 1 : q.idx;
      return { ...q, picks, idx: next };
    });
  };

  const submit = async () => {
    setBusy(true);
    onError(null);
    try {
      const res = await apiFetch(submitPath, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ picks: quiz.picks }) });
      if (res.passed) {
        onPass(res);
      } else {
        setQuiz((q) => ({ ...q, review: res.review, need: res.need, idx: 0 }));
      }
    } catch (err) {
      onError(err.message || 'Could not grade the answers.');
    } finally {
      setBusy(false);
    }
  };

  if (!quiz) {
    return (
      <button type="button" className="qs-cta" disabled={busy} onClick={start}>
        {busy ? 'Loading…' : 'Start the questions'}
      </button>
    );
  }

  // Graded: walk every question with the correction and the why.
  if (quiz.review) {
    const got = quiz.review.filter((r) => r.correct).length;
    return (
      <div className="lp-quiz">
        <p className="lp-quiz__fail" role="alert">
          {got}/{quiz.questions.length} — you needed {quiz.need}. Here's the short review, then take it again.
        </p>
        {quiz.review.map((r, qi) => (
          <div key={qi} className="lp-quiz__q">
            <p className="lp-quiz__qt">{qi + 1}. {r.q}</p>
            <p className={`lp-quiz__verdict ${r.correct ? ' is-ok' : ' is-no'}`}>
              {r.correct ? '✓ You had it' : `✗ You picked “${r.picked}” — correct: ${r.correctOption}`}
            </p>
            {r.why && <p className="lp-quiz__why">{r.why}</p>}
          </div>
        ))}
        <button type="button" className="qs-cta" disabled={busy} onClick={start}>
          {busy ? 'Loading…' : 'Retry the test'}
        </button>
      </div>
    );
  }

  const qi = Math.min(quiz.idx, quiz.questions.length - 1);
  const q = quiz.questions[qi];
  const allPicked = !quiz.picks.includes(-1);
  return (
    <div className="lp-quiz">
      <div className="lp-quiz__prog" aria-label={`Question ${qi + 1} of ${quiz.questions.length}`}>
        {quiz.questions.map((_, di) => (
          <span key={di} className={`lp-quiz__dot${di === qi ? ' is-now' : ''}${quiz.picks[di] >= 0 ? ' is-done' : ''}`} />
        ))}
        <span className="lp-quiz__count">{qi + 1} of {quiz.questions.length}</span>
      </div>
      <div className="lp-quiz__q">
        <p className="lp-quiz__qt">{q.q}</p>
        <div className="lp-quiz__opts" role="radiogroup" aria-label={q.q}>
          {q.options.map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={quiz.picks[qi] === o}
              className={`lp-quiz__opt${quiz.picks[qi] === q.options.indexOf(o) ? ' is-on' : ''}`}
              onClick={() => pick(qi, q.options.indexOf(o))}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
      {allPicked && (
        <button type="button" className="qs-cta" disabled={busy} onClick={submit}>
          {busy ? 'Grading…' : 'Submit answers'}
        </button>
      )}
      {!allPicked && <p className="lp-quiz__hint">Answer all {quiz.questions.length} — the submit appears at the last one.</p>}
    </div>
  );
}

/* ---- the lane choice (step 5) ---- */
function ChoiceBody({ onApplied, onError, track }) {
  const [pick, setPick] = useState(track || null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="lp-choice" role="radiogroup" aria-label="Choose your path">
      {['soc', 'pentest', 'cloud'].map((t) => (
        <button key={t} type="button" role="radio" aria-checked={pick === t} className={`lp-track${pick === t ? ' is-on' : ''}`} onClick={() => setPick(t)}>
          <span className="lp-track__name">{{ soc: 'Defender (SOC)', pentest: 'Attacker (Pentest)', cloud: 'Cloud Security' }[t]}</span>
          <span className="lp-track__line">{{
            soc: 'You defend — logs, alerts, incidents, response.',
            pentest: 'You break things on purpose — web, recon, exploits.',
            cloud: 'You secure the cloud everything runs on.',
          }[t]}</span>
        </button>
      ))}
      <button
        type="button"
        className="qs-cta"
        disabled={!pick || busy}
        onClick={async () => {
          setBusy(true);
          onError(null);
          try {
            const res = await apiFetch('/path/choose', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ track: pick }) });
            onApplied(res);
          } catch (err) { onError(err.message || 'Could not save the choice.'); } finally { setBusy(false); }
        }}
      >
        {busy ? 'Choosing…' : 'Confirm this path →'}
      </button>
    </div>
  );
}

/* ---- the TryHackMe connect (step 3) ---- */
function ThmBody({ onApplied, onError }) {
  const [thm, setThm] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="lp-connect">
      <p className="lp-connect__signup">
        New to TryHackMe?{' '}
        <a href="https://tryhackme.com/signup" target="_blank" rel="noreferrer">
          Create a free account <Icon name="external" size={12} />
        </a>{' '}
        — it takes two minutes and the free rooms are enough for this path.
      </p>
      <ol className="lp-howto">
        <li>Create your free account on <b>tryhackme.com</b>.</li>
        <li>Tap your avatar (top right) and open your <b>public profile</b>.</li>
        <li>Copy the link from the address bar — it looks like <code>tryhackme.com/p/yourname</code> — and paste it below.</li>
      </ol>
      <label className="lp-connect__label" htmlFor="lp-thm">Paste your profile link, or type your username</label>
      <div className="lp-connect__row">
        <input
          id="lp-thm"
          className="lp-connect__input"
          value={thm}
          maxLength={120}
          placeholder="tryhackme.com/p/yourname — paste it right here"
          onChange={(e) => setThm(e.target.value)}
        />
        <button
          type="button"
          className="qs-cta"
          disabled={busy || thm.trim().length < 3}
          onClick={async () => {
            setBusy(true);
            onError(null);
            try {
              const res = await apiFetch('/path/connect-thm', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ username: thm.trim() }) });
              onApplied(res);
            } catch (err) { onError(err.message || 'Could not connect.'); } finally { setBusy(false); }
          }}
        >
          {busy ? 'Connecting…' : 'Connect'}
        </button>
      </div>
      <p className="lp-connect__note">Self-reported for now — the verified upgrade (Hack The Box token) lands later.</p>
    </div>
  );
}

/* ---- the step page: Learn → Do → Prove, then the complete screen ---- */
function StepPage({ stepId, onBack, onOpenStep }) {
  const [phase, setPhase] = useState('loading');
  const [step, setStep] = useState(null);
  const [view, setView] = useState(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [phishPick, setPhishPick] = useState(null);
  const [verdict, setVerdict] = useState(null);

  const load = useCallback(async () => {
    setPhase('loading');
    try {
      const [s, v] = await Promise.all([
        apiFetch(`/path/step/${stepId}`, { headers: authHeaders() }),
        apiFetch('/path', { headers: authHeaders() }),
      ]);
      setStep(s);
      setView(v);
      setDone(Boolean(v.steps.find((x) => x.id === stepId)?.done));
      setPhase('ready');
    } catch (err) {
      if (err.message.includes('401') || /Not signed in/i.test(err.message)) { window.location.assign('/join'); return; }
      setError(err.message || 'Could not load the step.');
      setPhase('ready');
    }
  }, [stepId]);

  useEffect(() => { load(); }, [load]);

  const applyView = (res) => { if (res.steps) setView(res); };

  const markDone = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch('/path/complete', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ stepId }) });
      applyView(res);
      setDone(true);
    } catch (err) {
      setError(err.message || 'Could not save the step.');
    } finally {
      setBusy(false);
    }
  };

  if (phase === 'loading') {
    return <main className="qd-h lp" aria-busy="true"><div className="skeleton" style={{ height: 340, borderRadius: 16 }} /></main>;
  }
  if (!step) {
    return (
      <main className="qd-h lp">
        <div className="qd-center" role="alert"><h2 className="qd-h2">No such step</h2><button type="button" className="qd-btn qd-btn--primary" onClick={onBack}>Back to the path</button></div>
      </main>
    );
  }

  const viewStep = view?.steps.find((x) => x.id === stepId);
  const nextStep = view && !view.finished && viewStep?.done && view.current
    ? view.steps.find((x) => x.id === view.current.id)
    : null;

  if (done) {
    return (
      <main className="qd-h lp" aria-label={`Step: ${step.title}`}>
        <button type="button" className="lp-back" onClick={onBack}><Icon name="arrow" size={14} /> The Path</button>
        <section className="lp-complete" aria-label="Step complete">
          <span className="lp-complete__check"><Icon name="check" size={22} /></span>
          <h1 className="lp-complete__title">Step complete.</h1>
          <p className="lp-complete__sub">{step.title}{nextStep ? <> — <b>{nextStep.title}</b> is open.</> : ' The whole path is behind you.'}</p>
          {step.id === 'connect-thm' && view?.thm && (
            <p className="lp-complete__connected">
              Connected as <b>{view.thm}</b> · <a href={`https://tryhackme.com/p/${view.thm}`} target="_blank" rel="noreferrer">view profile</a>
            </p>
          )}
          {step.id === 'choose-path' && view?.track && (
            <div className="lp-complete__change">
              <p className="lp-sec__body">
                Your onboarding put you on the <b>{view.laneName}</b> path — keep it or change it whenever; Stage 3 re-bends around the new lane and finished steps stay finished.
              </p>
              <ChoiceBody onApplied={(res) => { applyView(res); }} onError={setError} track={view.track} />
            </div>
          )}
          {nextStep ? (
            <div className="lp-complete__row">
              <button type="button" className="qs-cta" onClick={() => onOpenStep(nextStep.id)}>
                Next: {nextStep.title} →
              </button>
              <button type="button" className="lp-ghostbtn" onClick={onBack}>Back to the path</button>
            </div>
          ) : (
            <button type="button" className="qs-cta" onClick={onBack}>Back to the path</button>
          )}
        </section>
      </main>
    );
  }

  const isCurrent = view?.current?.id === stepId;
  const isTest = step.kind === 'test';

  return (
    <main className="qd-h lp" aria-label={`Step: ${step.title}`}>
      <button type="button" className="lp-back" onClick={onBack}><Icon name="arrow" size={14} /> The Path</button>

      <header className="lp-shead">
        <p className="lp-shead__eyebrow">Step {viewStep?.n} · {KIND_LABEL[step.kind]} · {step.minutes} min</p>
        <h1 className="lp-shead__title">{step.title}</h1>
        {!isCurrent && viewStep && !viewStep.done && <p className="lp-shead__note">Locked — finish the earlier steps first. You can still read ahead{step.testOutArea ? ' or test out' : ''}.</p>}
      </header>

      {error && <p className="lp-error" role="alert">{error}</p>}

      {/* LEARN — the lesson: story, 3D visuals, animated flows, practice */}
      <section className="lp-sec" aria-label="Learn">
        <h2 className="lp-sec__head"><span className="lp-sec__tag">Learn</span> {step.title} <span className="lp-sec__time">· {step.minutes} min</span></h2>
        {hasLesson(step.id) ? <LessonBody id={step.id} /> : (
          <p className="lp-sec__body">{step.detail || 'The lesson text lands with the content pass — what you’ll read, watch, and try here is being written for this exact step.'}</p>
        )}
      </section>

      {/* DO — the lab / drill slot (setup and choice steps have no lab) */}
      {step.kind !== 'test' && step.kind !== 'setup' && step.kind !== 'choice' && (
        <section className="lp-sec" aria-label="Do">
          <h2 className="lp-sec__head"><span className="lp-sec__tag">Do</span> Hands-on</h2>
          {step.id === 'spot-phish' ? (
            <div className="lp-phish">
              <div className="lp-phish__mails">
                {['a', 'b'].map((k) => (
                  <button key={k} type="button" className={`lp-phish__mail${phishPick === k ? ' is-pick' : ''}`} onClick={() => setPhishPick(k)}>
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
                  setBusy(true);
                  try {
                    const res = await apiFetch('/path/phish', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ pick: phishPick }) });
                    setVerdict({ correct: res.correct, text: res.verdict });
                    if (res.steps) { applyView(res); setDone(true); }
                  } catch (err) { setError(err.message || 'Could not check the pick.'); } finally { setBusy(false); }
                }}
              >
                That’s the phish
              </button>
            </div>
          ) : step.recommends ? (
            <div className="lp-recommends">
              {step.recommends.map((r) => (
                <button key={r.to} type="button" className="lp-recommends__chip" onClick={() => gotoRoute(r.to)}>
                  {r.label} <Icon name="external" size={12} />
                </button>
              ))}
            </div>
          ) : (
            <p className="lp-sec__body">The lab lands with the content pass — a hands-on exercise built for this step.</p>
          )}
        </section>
      )}

      {/* PROVE — the graded test, or the mark */}
      <section className="lp-sec" aria-label="Prove">
        <h2 className="lp-sec__head"><span className="lp-sec__tag">Prove</span> {isTest ? 'The test' : 'Finish the step'}</h2>
        {isCurrent ? (
          isTest ? (
            <Quiz fetchPath={`/path/test/${stepId}`} submitPath={`/path/test/${stepId}`} onPass={(res) => { applyView(res); setDone(true); }} onError={setError} />
          ) : step.id === 'choose-path' ? (
            <ChoiceBody onApplied={(res) => { applyView(res); setDone(true); }} onError={setError} track={view?.track} />
          ) : step.id === 'connect-thm' ? (
            <ThmBody onApplied={(res) => { applyView(res); setDone(true); }} onError={setError} />
          ) : step.testOutArea ? (
            <>
              <button type="button" className="qs-cta" disabled={busy} onClick={markDone}>Mark step done →</button>
              <details className="lp-testout">
                <summary>Already know this? Test out instead</summary>
                <Quiz fetchPath={`/path/testout/${stepId}`} submitPath={`/path/testout/${stepId}`} onPass={(res) => { applyView(res); setDone(true); }} onError={setError} />
              </details>
            </>
          ) : (
            <button type="button" className="qs-cta" disabled={busy} onClick={markDone}>{busy ? 'Saving…' : 'Mark step done →'}</button>
          )
        ) : step.testOutArea ? (
          <details className="lp-testout" open>
            <summary>Test out of this step</summary>
            <Quiz fetchPath={`/path/testout/${stepId}`} submitPath={`/path/testout/${stepId}`} onPass={(res) => { applyView(res); setDone(true); }} onError={setError} />
          </details>
        ) : step.id === 'connect-thm' && view?.thm ? (
          <p className="lp-step__fact">
            Connected as <b>{view.thm}</b> · <a href={`https://tryhackme.com/p/${view.thm}`} target="_blank" rel="noreferrer">view profile</a>
          </p>
        ) : step.id === 'choose-path' && view?.track ? (
          <>
            <p className="lp-sec__body">
              This came from your onboarding — you're on the <b>{view.laneName}</b> path.
              Change it whenever; Stage 3 re-bends around the new lane and everything you finished stays finished.
            </p>
            <ChoiceBody onApplied={(res) => { applyView(res); setDone(Boolean(res.steps.find((x) => x.id === 'choose-path')?.done) || true); }} onError={setError} track={view.track} />
          </>
        ) : (
          <p className="lp-sec__body">{viewStep?.done ? 'Done.' : 'Locked — the earlier steps open this.'}</p>
        )}
      </section>
    </main>
  );
}

/* ---- the path sheet ---- */
export default function LearnPage() {
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [view, setView] = useState(null);
  const [stepId, setStepId] = useState(() => {
    const m = /^\/app\/learn\/([\w-]+)\/?$/.exec(window.location.pathname);
    return m ? m[1] : null;
  });
  const [openStages, setOpenStages] = useState(null); // null = auto (current stage only)
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(0);

  // Back/forward re-resolves the step route.
  useEffect(() => {
    const sync = () => {
      const m = /^\/app\/learn\/([\w-]+)\/?$/.exec(window.location.pathname);
      setStepId(m ? m[1] : null);
      setRefresh((n) => n + 1);
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const load = useCallback(async () => {
    setPhase('loading');
    setError(null);
    try {
      const res = await apiFetch('/path', { headers: authHeaders() });
      setView(res);
      setPhase('ready');
    } catch (err) {
      if (err.message.includes('401') || /Not signed in/i.test(err.message)) { window.location.assign('/join'); return; }
      setPhase('error');
    }
  }, []);

  useEffect(() => { load(); }, [load, refresh]);

  const openStep = (id) => {
    window.history.pushState({}, '', `/app/learn/${id}`);
    setStepId(id);
    setRefresh((n) => n + 1);
  };
  const backToPath = () => {
    window.history.pushState({}, '', '/app/learn');
    setStepId(null);
    setRefresh((n) => n + 1);
  };

  if (stepId && phase === 'ready') {
    return <StepPage key={stepId} stepId={stepId} onBack={backToPath} onOpenStep={openStep} />;
  }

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
        <div className="skeleton" style={{ width: 320, height: 30, margin: '26px 0 18px' }} />
        <div className="skeleton lp-card" style={{ height: 140, marginBottom: 16 }} />
        <div className="skeleton lp-card" style={{ height: 320 }} />
      </main>
    );
  }

  const pathName = view.laneName ? `${view.laneName} path` : 'Your path';
  const current = view.current;
  const stages = view.stages
    .map((st) => ({ ...st, steps: view.steps.filter((s) => s.stage === st.id) }))
    .filter((st) => st.steps.length > 0);
  const openIds = openStages || [current?.stage || stages[0]?.id];
  const toggleStage = (id) => setOpenStages((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const testOutCandidates = (s) => s.testOutable && !s.done;

  return (
    <main className="qd-h lp" aria-label="The Path">
      <header className="lp-head">
        <div>
          <h1 className="lp-head__title">{pathName}</h1>
          <p className="lp-head__sub">
            {view.finished
              ? 'Complete — every stage, all the way to placed.'
              : <>Step {current?.n} of {view.progress.total} · {view.progress.pct}%</>}
          </p>
        </div>
      </header>

      {/* the one big Continue card */}
      {!view.finished && current && (
        <section className="lp-continue" aria-label="Continue">
          <div className="lp-continue__meta">
            <span className="lp-continue__eyebrow">Continue</span>
            <span className="lp-continue__tags">
              <span className="lp-step__chip">{KIND_LABEL[current.kind]}</span>
              <span className="lp-step__chip">{current.minutes} min</span>
              {current.testOut && <span className="lp-step__chip is-out">tested out</span>}
            </span>
          </div>
          <h2 className="lp-continue__title">{current.title}</h2>
          <button type="button" className="qs-cta" onClick={() => openStep(current.id)}>
            {current.kind === 'test' ? 'Take the test →' : 'Start step →'}
          </button>
        </section>
      )}

      {view.recap && !view.finished && current && (
        <div className="lp-recap" role="status">
          <Icon name="arrow" size={14} />
          <p>Welcome back — <b>{current.title}</b> is where you left off{view.lastDone ? <> (last finished: {view.lastDone})</> : null}.</p>
        </div>
      )}

      {stages.map((st) => {
        const stDone = st.steps.filter((s) => s.done).length;
        const isOpen = openIds.includes(st.id);
        return (
          <section key={st.id} className="lp-stage" aria-label={`Stage: ${st.name}`}>
            <button type="button" className="lp-stage__toggle" aria-expanded={isOpen} onClick={() => toggleStage(st.id)}>
              <h2 className="lp-stage__name">
                {st.name}
                {st.id === 's3' && view.laneName ? <span className="lp-stage__lane"> · {view.laneName}</span> : null}
                <span className="lp-stage__count">{stDone}/{st.steps.length}</span>
              </h2>
              <span className="lp-stage__blurb">{st.blurb}</span>
              <span className="lp-stage__chev"><Icon name="chevron" size={14} /></span>
            </button>
            {isOpen && (
              <ol className="lp-steps">
                {st.steps.map((s) => {
                  const eligible = testOutCandidates(s);
                  return (
                    <li key={s.id} className={`lp-step${s.done ? ' is-done' : ''}${s.current ? ' is-current' : ''}${s.locked ? ' is-locked' : ''}`}>
                      <div className="lp-step__rowwrap">
                        <button
                          type="button"
                          className="lp-step__row"
                          onClick={() => { if (!s.locked) openStep(s.id); }}
                        >
                          <span className="lp-step__no">{s.done ? <Icon name="check" size={13} /> : s.n}</span>
                          <span className="lp-step__title">
                            {s.title}
                            {s.fromOnboarding && <span className="lp-step__chip is-out">from onboarding</span>}
                            {s.done && !s.testOut && !s.fromOnboarding && <span className="lp-step__chip">done</span>}
                            {s.testOut && <span className="lp-step__chip is-out">tested out</span>}
                          </span>
                          <span className="lp-step__tags">
                            <span className="lp-step__chip">{KIND_LABEL[s.kind]}</span>
                            <span className="lp-step__chip lp-step__chip--time">{s.minutes} min</span>
                          </span>
                          {s.current && <span className="lp-step__kind is-now">Start</span>}
                        </button>
                        {eligible && (
                          <button type="button" className="lp-step__testout" onClick={() => openStep(s.id)}>
                            Test out
                          </button>
                        )}
                        {s.locked && <span className="lp-step__lock"><Icon name="lock" size={13} /></span>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        );
      })}

      {view.finished && (
        <footer className="lp-done" aria-label="Path complete">
          <p className="lp-done__title">Placed.</p>
          <p className="lp-done__sub">The whole path — setup to offer. The Practice benches stay open.</p>
        </footer>
      )}
    </main>
  );
}
