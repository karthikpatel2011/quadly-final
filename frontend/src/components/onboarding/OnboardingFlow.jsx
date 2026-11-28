import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';

/* The path-based AI onboarding, Duolingo-structured: a progress bar, one
   thing per screen, a dopamine micro-quiz mid-flow, and an adaptive
   diagnostic built from exactly the areas the student claims (plus any
   topics they type). The AI writes the diagnostic questions and maps the
   answers against the real market for the role paths. The dashboard gates
   on onboarding: no completed setup, no entry. */

const TRACKS = [
  { id: 'cyber', index: '01', name: 'Cybersecurity', line: 'You defend systems — hunting what’s real in the noise. In the future, that potential only grows.', color: '#38BDF8' },
  { id: 'aiml', index: '02', name: 'AI & ML', line: 'You build automations and testing — so in the future, you have the potential to build AI.', color: '#A78BFA' },
];

const PATH_OPTIONS = {
  cyber: {
    goals: ['Get hired in security', 'Getting freelance side income', 'Grow into a security engineer role', 'Just exploring for now'],
    areas: [
      { key: 'networking', name: 'Networking' },
      { key: 'web', name: 'Web & HTML' },
      { key: 'linux', name: 'Linux & terminal' },
      { key: 'scripting', name: 'Python scripting' },
    ],
  },
  aiml: {
    goals: ['Build AI products', 'Getting freelance side income', 'Automate my current work', 'Just exploring for now'],
    areas: [
      { key: 'prompting', name: 'Prompting & context' },
      { key: 'python', name: 'Python basics' },
      { key: 'data', name: 'Data & datasets' },
      { key: 'automations', name: 'Automations & triggers' },
    ],
  },
};

// Where the student is lacking — one honest line per weak area.
const AREA_FEEDBACK = {
  networking: 'Networking is the floor of security — start with DNS, ports, and how machines talk.',
  web: 'The web is where most attacks land — HTML basics and how requests flow.',
  linux: 'Security lives in the terminal — ls, sudo, permissions, logs.',
  scripting: 'Python is the security Swiss knife — small scripts that check things for you.',
  prompting: 'Prompting is a craft — context, a clear ask, and a way to verify.',
  python: 'Python is the automation engine — small scripts that do real work.',
  data: 'Data sense comes first — what a dataset is and why bad data breaks models.',
  automations: 'Automations are chains — one trigger, clear actions, verified results.',
};

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [barOpen, setBarOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState({ goal: '', situation: '' });
  const [areas, setAreas] = useState([]); // multi-select: the areas they know something about
  const [topics, setTopics] = useState(''); // comma-separated free input
  const [phishPick, setPhishPick] = useState(null); // the dopamine micro-quiz
  const [diag, setDiag] = useState(null); // { questions, source } — adaptive, built by the AI
  const [diagBusy, setDiagBusy] = useState(false);
  const [diagErr, setDiagErr] = useState('');
  const [diagIdx, setDiagIdx] = useState(0);
  const [diagPicks, setDiagPicks] = useState([]); // chosen indices per question
  const [aiPaths, setAiPaths] = useState(null); // { verdict, paths: [3], source }
  const [pathsBusy, setPathsBusy] = useState(false);
  const [pathsErr, setPathsErr] = useState('');
  const [rolePick, setRolePick] = useState(null);
  const [save, setSave] = useState('idle');
  const [saveMsg, setSaveMsg] = useState('');
  const stageRef = useRef(null);

  const pickedTrack = picked ? TRACKS.find((t) => t.id === picked) : null;
  const options = picked ? PATH_OPTIONS[picked] : null;
  const trackColor = pickedTrack?.color || '#38BDF8';
  const hasDiag = areas.length > 0 || topics.trim().length > 0;

  // The step sequence is stable per choice: the diagnostic only exists when
  // the student claimed an area or typed topics — zero-knowledge starts at
  // zero with no gatekeeping.
  const seq = useMemo(() => {
    const f = ['intro'];
    if (!picked) return f;
    f.push('goal', 'micro', 'situation', 'knowledge');
    if (hasDiag) f.push('diag', 'results');
    f.push('genpaths', 'paths', 'done');
    return f;
  }, [picked, hasDiag, topics]);

  const step = seq[stepIndex] ?? 'intro';
  const progress = Math.round((stepIndex / Math.max(1, seq.length - 1)) * 100);
  const questionNumber = seq.slice(0, stepIndex).filter((s) => s === 'goal' || s === 'situation' || s === 'knowledge').length + (['goal','situation','knowledge'].includes(step) ? 1 : 0);

  useEffect(() => { document.title = 'Quadly — Setup'; }, []);

  // Motion: every step settles in; reduced motion gets none of it.
  useEffect(() => {
    if (!stageRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const els = stageRef.current.querySelectorAll('.ob2-step > *');
    const tween = gsap.fromTo(els, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06, clearProps: 'all' });
    return () => tween.kill();
  }, [stepIndex]);

  useEffect(() => {
    if (!barOpen || !stageRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const tween = gsap.from(stageRef.current.querySelectorAll('.ob2-bar__open > *'), { opacity: 0, y: -10, duration: 0.35, ease: 'power2.out', stagger: 0.06, clearProps: 'all' });
    return () => tween.kill();
  }, [barOpen]);

  function go(stepName) {
    const i = seq.indexOf(stepName);
    if (i >= 0) setStepIndex(i);
  }

  function next() {
    const i = seq.indexOf(step);
    if (i < seq.length - 1) setStepIndex(i + 1);
  }

  function back() {
    const i = seq.indexOf(step);
    if (i > 0) setStepIndex(i - 1);
  }

  function choosePath(id) {
    setPicked(id);
  }

  function toggleArea(key) {
    setAreas((a) => (a.includes(key) ? a.filter((x) => x !== key) : [...a, key]));
  }

  function pickZero() {
    setAreas([]);
    setTopics('');
  }

  // The AI builds the adaptive diagnostic from exactly the areas they picked
  // and the topics they typed. The server holds itself to the 10s budget.
  useEffect(() => {
    if (step !== 'diag' || diag || diagBusy) return;
    setDiagBusy(true);
    apiFetch('/onboarding/diagnostic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: picked, areas, topics }),
    })
      .then((res) => {
        setDiag({ questions: res.questions, source: res.source });
        setDiagIdx(0);
        setDiagPicks([]);
      })
      .catch((err) => setDiagErr(err.message || 'The check didn’t build — go back and try again.'))
      .finally(() => setDiagBusy(false));
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function nextDiag() {
    if (diagIdx < (diag?.questions.length || 0) - 1) {
      setDiagIdx(diagIdx + 1);
      return;
    }
    go('results');
  }

  // The AI reads everything — answers, diagnostic score, weak areas, typed
  // topics — and maps it against the real market.
  useEffect(() => {
    if (step !== 'genpaths' || aiPaths || pathsBusy) return;
    setPathsBusy(true);
    const strong = [];
    const weak = [];
    const perArea = {};
    (diag?.questions || []).forEach((q, i) => {
      const ok = diagPicks[i] === q.answer;
      perArea[q.area] = perArea[q.area] || { c: 0, t: 0 };
      perArea[q.area].t += 1;
      if (ok) { perArea[q.area].c += 1; }
    });
    Object.entries(perArea).forEach(([area, v]) => {
      if (v.c / v.t >= 0.5) strong.push(area);
      else weak.push(area);
    });
    apiFetch('/onboarding/recommend-paths', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: picked,
        goal: answers.goal,
        situation: answers.situation,
        knowledge: areas.join(', ') || 'nothing yet',
        topics,
        score: diagPicks.filter((p, i) => p === (diag?.questions[i]?.answer)).length,
        of: (diag?.questions || []).length,
        strong,
        weak,
      }),
    })
      .then((res) => {
        setAiPaths(res);
        const best = res.paths.find((p) => p.best);
        if (best) setRolePick(best.name);
        setStepIndex(seq.indexOf('paths'));
      })
      .catch((err) => setPathsErr(err.message || 'The comparison didn’t come through — go back and try again.'))
      .finally(() => setPathsBusy(false));
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function submit() {
    if (save === 'saving') return;
    setSave('saving');
    let email = null;
    try { email = localStorage.getItem('quadly:email'); } catch { /* ignore */ }
    const knowledgeText = areas.length
      ? areas.join(', ') + (topics.trim() ? ' + topics: ' + topics.trim() : '')
      : 'Nothing yet — starting from zero';
    const score = (diag?.questions || []).reduce((n, q, i) => n + (diagPicks[i] === q.answer ? 1 : 0), 0);
    const of = (diag?.questions || []).length || 0;
    apiFetch('/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        path: picked,
        goal: answers.goal,
        situation: answers.situation,
        knowledge: knowledgeText,
        areas,
        topics: topics.trim(),
        gauge: of ? { score, of } : null,
        roleInterest: rolePick || 'Not set',
        checkSource: diag?.source || 'skipped',
      }),
    })
      .then(() => {
        setSave('saved');
        setTimeout(() => window.location.assign('/app'), 700);
      })
      .catch((err) => {
        setSave('error');
        setSaveMsg(err.message || 'Couldn’t save — is the backend running?');
      });
  }

  useEffect(() => {
    if (step === 'done' && save === 'idle') submit();
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- derived for the results screen ----
  const diagQs = diag?.questions || [];
  const diagTotal = diagQs.length;
  const diagScore = diagQs.reduce((n, q, i) => n + (diagPicks[i] === q.answer ? 1 : 0), 0);
  const perArea = {};
  diagQs.forEach((q, i) => {
    perArea[q.area] = perArea[q.area] || { c: 0, t: 0 };
    perArea[q.area].t += 1;
    if (diagPicks[i] === q.answer) perArea[q.area].c += 1;
  });
  const weakAreas = Object.entries(perArea).filter(([, v]) => v.c / v.t < 0.5).map(([a]) => a);

  const currentDiag = diag?.questions?.[diagIdx] ?? null;
  const currentDiagPicked = diagPicks[diagIdx];
  const microDone = phishPick !== null;

  return (
    <main className="ob2">
      <p className="ob2__count">
        {step === 'intro' && 'Before we start'}
        {step === 'goal' && `Question ${questionNumber} of 3`}
        {step === 'micro' && 'Quick break — 10 seconds'}
        {step === 'situation' && `Question ${questionNumber} of 3`}
        {step === 'knowledge' && `Question ${questionNumber} of 3`}
        {step === 'diag' && 'Your skill check'}
        {step === 'results' && 'Your results'}
        {step === 'genpaths' && 'Reading the market for you'}
        {step === 'paths' && 'Where this leads'}
        {step === 'done' && 'All set'}
      </p>

      <div className="ob2-progress" aria-hidden="true">
        <div className="ob2-progress__fill" style={{ width: progress + '%' }} />
      </div>

      <div className="ob2__stage" key={stepIndex} ref={stageRef}>
        {/* ---- intro: the bar opens the two tracks; clicking one enters it ---- */}
        {step === 'intro' && (
          <section className="ob2-step" aria-label="The two tracks">
            <h1 className="ob2__q">Two tracks. One job.</h1>
            <p className="ob2__sub">
              Cybersecurity has 3.5M+ open roles worldwide and AI is the
              fastest-growing skill on record — here, you learn both by doing
              the job.
            </p>

            <div className="ob2-barwrap">
              <button
                type="button"
                className="ob2-bar"
                aria-expanded={barOpen}
                onClick={() => setBarOpen(!barOpen)}
              >
                <span className="ob2-bar__label">The tracks</span>
                <span className="ob2-bar__names">Cybersecurity · AI &amp; ML</span>
                <span className="ob2-bar__toggle" aria-hidden="true">{barOpen ? '−' : '+'}</span>
              </button>

              {barOpen && (
                <div className="ob2-bar__open">
                  <div className="ob2-tracks">
                    {TRACKS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={picked === t.id}
                        className={`ob2-track${picked === t.id ? ' is-on' : ''}`}
                        onClick={() => choosePath(t.id)}
                        style={{ '--track-color': t.color }}
                      >
                        <span className="ob2-track__index">{t.index}</span>
                        <span className="ob2-track__name">{t.name}</span>
                      </button>
                    ))}
                  </div>
                  {picked && (
                    <>
                      <p className="ob2-pickline">
                        {TRACKS.find((t) => t.id === picked).line}
                      </p>
                      <button type="button" className="ob2-cta" onClick={() => next()}>
                        Start the {TRACKS.find((t) => t.id === picked).name} track →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---- Q1: goal ---- */}
        {step === 'goal' && options && (
          <section className="ob2-step" aria-label="Your goal">
            <h1 className="ob2__q">What’s your goal?</h1>
            <p className="ob2__sub">
              On the {pickedTrack?.name} track — pick the one that’s most true.
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label="Your goal">
              {options.goals.map((g) => (
                <button key={g} type="button" role="radio" aria-checked={answers.goal === g}
                  className={`ob2-row${answers.goal === g ? ' is-on' : ''}`} onClick={() => setAnswers((a) => ({ ...a, goal: g }))}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{g}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={!answers.goal} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- the dopamine micro-quiz: spot the phish ---- */}
        {step === 'micro' && (
          <section className="ob2-step" aria-label="Quick break — spot the phish">
            <h1 className="ob2__q">Quick one — which email is the phish?</h1>
            <p className="ob2__sub">Tap one. Trust your gut — this is what the job feels like.</p>
            <div className="ob2-phish">
              <button
                type="button"
                className={`ob2-phish__mail is-a${phishPick === 'a' ? ' is-pick' : ''}${phishPick ? ' is-locked' : ''}`}
                onClick={() => setPhishPick('a')}
              >
                <span className="ob2-phish__from">security@yourbank-verify.ru</span>
                <span className="ob2-phish__subj">URGENT — verify your password now</span>
                <span className="ob2-phish__body">Your account will be locked in 24 hours unless you confirm your password on our secure page.</span>
              </button>
              <button
                type="button"
                className={`ob2-phish__mail is-b${phishPick === 'b' ? ' is-pick' : ''}${phishPick ? ' is-locked' : ''}`}
                onClick={() => setPhishPick('b')}
              >
                <span className="ob2-phish__from">no-reply@yourbank.com</span>
                <span className="ob2-phish__subj">Your monthly statement is ready</span>
                <span className="ob2-phish__body">Your statement for this month is available in the app. We never ask for your password by email.</span>
              </button>
            </div>
            {phishPick && (
              <div className={`ob2-phish__verdict is-${phishPick === 'a' ? 'right' : 'wrong'}`}>
                {phishPick === 'a'
                  ? 'Exactly — the lookalike domain and the urgency are the tells. That instinct is the job.'
                  : 'Actually, that one’s real — the other mail shouts urgency from a lookalike domain. Now you know the tell.'}
              </div>
            )}
            <div className="ob2__nav">
              {phishPick && <button type="button" className="ob2-cta" onClick={next}>Nice — keep going →</button>}
            </div>
          </section>
        )}

        {/* ---- Q2: situation ---- */}
        {step === 'situation' && (
          <section className="ob2-step" aria-label="Your current situation">
            <h1 className="ob2__q">What’s your current situation?</h1>
            <p className="ob2__sub">“Still in college” is completely fine — the plan is built around where you are.</p>
            <div className="ob2-rows" role="radiogroup" aria-label="Your current situation">
              {['Still in college', 'Final year', 'Graduated, job hunting', 'Working — switching fields'].map((o) => (
                <button key={o} type="button" role="radio" aria-checked={answers.situation === o}
                  className={`ob2-row${answers.situation === o ? ' is-on' : ''}`} onClick={() => setAnswers((a) => ({ ...a, situation: o }))}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={!answers.situation} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- Q3: knowledge — multi-select areas, zero-knowledge honoured, topics typed ---- */}
        {step === 'knowledge' && options && (
          <section className="ob2-step" aria-label="What you already know">
            <h1 className="ob2__q">What do you already know?</h1>
            <p className="ob2__sub">
              Tap every area you know something about — or start from zero. The
              AI calibrates your check to exactly this.
            </p>

            <div className="ob2-areas" role="group" aria-label="Areas you know">
              <button
                type="button"
                className={`ob2-area${areas.length === 0 && !topics.trim() ? ' is-zero' : ''}`}
                onClick={() => { setAreas([]); setTopics(''); }}
              >
                Nothing yet — start from zero
              </button>
              {options.areas.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  aria-pressed={areas.includes(a.key)}
                  className={`ob2-area${areas.includes(a.key) ? ' is-on' : ''}`}
                  onClick={() => toggleArea(a.key)}
                >
                  {a.name}
                </button>
              ))}
            </div>

            <div className="ob2-typed">
              <label className="ob2-typed__label" htmlFor="ob2-topics">
                Or type the topics and skills you already know — comma separated
              </label>
              <input
                id="ob2-topics"
                className="ob2-input"
                placeholder="e.g. git, linux, excel, port scanning"
                maxLength={200}
                value={topics}
                onChange={(e) => setTopics(e.target.value)}
              />
            </div>

            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- the adaptive diagnostic: AI-built for their exact areas ---- */}
        {step === 'diag' && (
          <section className="ob2-step" aria-label="Your skill check">
            {!diag ? (
              <>
                <h1 className="ob2__q">Now we are going to do a small skill check.</h1>
                <div className="ob2-loading" role="status" aria-live="polite">
                  <span className="ob2-spinner" aria-hidden="true" />
                  <p className="ob2-loading__label">
                    Just wait while we are creating the questions — built for
                    the areas you picked{topics.trim() ? ` and “${topics.trim()}”` : ''}.
                  </p>
                  <p className="ob2-loading__note">Real time — usually a few seconds, never more than ten.</p>
                </div>
                {diagErr ? <p className="ob2__save is-err" role="alert">{diagErr}</p> : null}
              </>
            ) : (
              <>
                <h1 className="ob2__q">{diag.questions[diagIdx]?.q}</h1>
                <p className="ob2__sub">
                  Skill check — {diagIdx + 1} of {diag.questions.length}
                  {diag.source === 'ai' ? ' · built for you' : ''}
                </p>
                <div className="ob2-rows" role="radiogroup" aria-label={diag.questions[diagIdx]?.q}>
                  {(diag.questions[diagIdx]?.options || []).map((o, oi) => (
                    <button key={o} type="button" role="radio" aria-checked={diagPicks[diagIdx] === oi}
                      className={`ob2-row${diagPicks[diagIdx] === oi ? ' is-on' : ''}`} onClick={() => setDiagPicks((p) => { const n = [...p]; n[diagIdx] = oi; return n; })}>
                      <span className="ob2-row__dot" aria-hidden="true" />
                      <span className="ob2-row__text">{o}</span>
                    </button>
                  ))}
                </div>
                <div className="ob2__nav">
                  <button type="button" className="ob2__back" onClick={back}>← Back</button>
                  <button type="button" className="ob2__next" disabled={diagPicks[diagIdx] === undefined} onClick={nextDiag}>Next →</button>
                </div>
              </>
            )}
          </section>
        )}

        {/* ---- results: score, strengths, where they're lacking ---- */}
        {step === 'results' && diag && (
          <section className="ob2-step" aria-label="Your results">
            <h1 className="ob2__q">
              {diagScore} of {diagTotal}.
            </h1>
            <p className="ob2__sub">
              {diagScore / Math.max(1, diagTotal) >= 0.6
                ? 'Strong start — the plan will skip the zero-level intro and push you forward.'
                : 'Now the honest picture — what you know, and where you’re lacking.'}
            </p>

            <div className="ob2-res">
              {Object.entries(perArea).map(([area, v]) => {
                const ratio = v.t ? v.c / v.t : 0;
                const weak = ratio < 0.5;
                return (
                  <div className="ob2-res__row" key={area}>
                    <span className="ob2-res__area">{area}</span>
                    <span className="ob2-res__bar" aria-hidden="true">
                      <span className={`ob2-res__fill${weak ? ' is-weak' : ''}`} style={{ width: Math.round(ratio * 100) + '%' }} />
                    </span>
                    <span className="ob2-res__num">{v.c}/{v.t}</span>
                  </div>
                );
              })}
            </div>

            {weakAreas.length > 0 && (
              <div className="ob2-res__lacking">
                <p className="ob2-res__lacking-title">Where you’re lacking</p>
                {weakAreas.map((a) => (
                  <p className="ob2-res__fb" key={a}>
                    <b>{a}</b> — {AREA_FEEDBACK[a] || 'We’ll cover it from zero in your first weeks.'}
                  </p>
                ))}
              </div>
            )}

            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" onClick={next}>Continue →</button>
            </div>
          </section>
        )}

        {/* ---- the AI reads the market: 3 paths + the verdict ---- */}
        {step === 'genpaths' && (
          <section className="ob2-step" aria-label="Comparing the paths">
            <h1 className="ob2__q">Reading the market for you.</h1>
            <div className="ob2-loading" role="status" aria-live="polite">
              <span className="ob2-spinner" aria-hidden="true" />
              <p className="ob2-loading__label">Comparing the 3 paths against your answers — and against how crowded each one is right now.</p>
            </div>
            {pathsErr ? <p className="ob2__save is-err" role="alert">{pathsErr}</p> : null}
          </section>
        )}

        {/* ---- the 3 paths + the verdict: which one is better ---- */}
        {step === 'paths' && aiPaths && (
          <section className="ob2-step" aria-label="The three paths">
            <h1 className="ob2__q">Three paths. One honest answer.</h1>
            <p className="ob2__sub">{aiPaths.verdict}</p>

            <div className="ob2-paths" role="radiogroup" aria-label="The three paths">
              {aiPaths.paths.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  role="radio"
                  aria-checked={rolePick === p.name}
                  className={`ob2-path${rolePick === p.name ? ' is-on' : ''}${p.best ? ' is-best' : ''}`}
                  onClick={() => setRolePick(p.name)}
                >
                  <span className="ob2-path__top">
                    <span className="ob2-path__name">{p.name}</span>
                    {p.best && <span className="ob2-path__best">Better in this market</span>}
                  </span>
                  <span className="ob2-path__fits">{p.fits}</span>
                  <span className="ob2-path__stats">
                    <span className="ob2-path__stat"><b>Salary</b>{p.salary}</span>
                    <span className={`ob2-path__stat ob2-path__comp is-${p.name.replace(/[^a-z]/gi, '').toLowerCase()}`}><b>Competition</b>{p.competition}</span>
                  </span>
                  <span className="ob2-path__japan">Japan — {p.japan}</span>
                </button>
              ))}
            </div>

            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- done ---- */}
        {step === 'done' && (
          <section className="ob2-step" aria-label="All set">
            <h1 className="ob2__q">You’re in.</h1>
            <p className="ob2__sub">
              Everything is saved to your profile on the {pickedTrack?.name} track.
              Your skill check tunes where your personalised plan starts.
            </p>
            <p className={`ob2__save ${save === 'error' ? 'is-err' : ''}`}>
              {save === 'saving' && 'Saving…'}
              {save === 'saved' && 'Saved ✓'}
              {save === 'error' && saveMsg}
            </p>
            <button
              type="button"
              className="ob2__go"
              disabled={save === 'saving' || save === 'idle'}
              onClick={() => (save === 'error' ? submit() : window.location.assign('/app'))}
            >
              {save === 'saving' || save === 'idle' ? 'Saving…' : save === 'error' ? 'Retry saving' : 'Open my dashboard'}
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
