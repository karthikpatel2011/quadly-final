import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import { playPing } from '../../lib/sfx.js';
import Logo from '../Logo.jsx';
import './onboarding.css';

/* The path-based AI onboarding, Didit-structured: a numbered stepper header
   on a deep-blue canvas, a floating dark card per step, a compulsory flow
   with no dead ends. Steps: intro → goal → spot-the-phish micro → situation
   → knowledge (multi-select areas + typed topics) → the AI builds a
   personalised 5-question skill check (10s budget) → results (score, gaps,
   feedback) → the AI compares 3 paths against the market → pick → done.
   The dashboard gates on onboarding: no completed setup, no entry. */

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

const TRACKS = [
  { id: 'cyber', index: '01', name: 'Cybersecurity', line: 'You defend systems — hunting what’s real in the noise. In the future, that potential only grows.' },
  { id: 'aiml', index: '02', name: 'AI & ML', line: 'You build automations and testing — so in the future, you have the potential to build AI.' },
];

// The stepper phases — numbered chips in the header, Didit-style.
const PHASES = [
  { id: 'goal', label: 'Goal' },
  { id: 'micro', label: 'Quick break' },
  { id: 'situation', label: 'Situation' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'skill', label: 'Skill check' },
  { id: 'paths', label: 'Your paths' },
];

function phaseFor(step) {
  if (step === 'goal' || step === 'micro') return 'goal';
  if (step === 'situation') return 'situation';
  if (step === 'knowledge') return 'knowledge';
  if (step === 'genq' || step.startsWith('check-')) return 'skill';
  if (step === 'genpaths' || step === 'paths') return 'paths';
  return null;
}

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0);
  const [barOpen, setBarOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '' });
  const [topicsText, setTopicsText] = useState('');
  const [check, setCheck] = useState(null); // { questions, source } — built by the AI
  const [checkPicks, setCheckPicks] = useState([]);
  const [checkBusy, setCheckBusy] = useState(false);
  const [checkErr, setCheckErr] = useState('');
  const [aiPaths, setAiPaths] = useState(null); // { verdict, paths: [3], source }
  const [pathsBusy, setPathsBusy] = useState(false);
  const [pathsErr, setPathsErr] = useState('');
  const [phishPick, setPhishPick] = useState(null); // the micro-quiz pick
  const [areas, setAreas] = useState([]); // multi-select: the areas they know something about
  const [rolePick, setRolePick] = useState(null);
  const [save, setSave] = useState('idle');
  const [saveMsg, setSaveMsg] = useState('');
  const stageRef = useRef(null);

  const pickedTrack = picked ? TRACKS.find((t) => t.id === picked) : null;
  const options = picked ? PATH_OPTIONS[picked] : null;

  // STABLE the moment a track is picked — it never rebuilds, so no
  // setStepIndex can ever slide against a different list.
  const steps = useMemo(() => (
    picked
      ? ['intro', 'preview', 'goal', 'micro', 'situation', 'knowledge', 'genq',
         'check-0', 'check-1', 'check-2', 'check-3', 'check-4',
         'genpaths', 'paths', 'done']
      : ['intro']
  ), [picked]);

  const step = steps[stepIndex] ?? 'intro';
  const checkIndex = step.startsWith('check-') ? Number(step.split('-')[1]) : -1;
  const currentQ = check?.questions?.[checkIndex] ?? null;

  useEffect(() => { document.title = 'Quadly — Setup'; }, []);

  // Motion: every step settles in; the bar open slides. Reduced motion gets
  // none of it.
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
    const i = steps.indexOf(stepName);
    if (i >= 0) setStepIndex(i);
  }

  function next() {
    const i = steps.indexOf(step);
    if (i < steps.length - 1) setStepIndex(i + 1);
  }

  function back() {
    const i = steps.indexOf(step);
    if (i > 0) setStepIndex(i - 1);
  }

  function choosePath(id) {
    setPicked(id);
  }

  // The AI builds the personalised skill check the moment the three answers
  // exist. The server holds itself to the 10-second budget.
  useEffect(() => {
    if (step !== 'genq' || check || checkBusy) return;
    setCheckBusy(true);
    apiFetch('/onboarding/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: picked, areas, goal: answers.goal, situation: answers.situation, knowledge: answers.knowledge, topics: topicsText }),
    })
      .then((res) => {
        setCheck({ questions: res.questions, source: res.source });
        setStepIndex(steps.indexOf('check-0'));
      })
      .catch((err) => setCheckErr(err.message || 'The questions didn’t build — go back and try again.'))
      .finally(() => setCheckBusy(false));
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // The AI reads everything — answers, skill-check score, weak areas — and
  // compares the 3 paths against the real market.
  useEffect(() => {
    if (step !== 'genpaths' || aiPaths || pathsBusy) return;
    setPathsBusy(true);
    const strong = [];
    const weak = [];
    const perArea = {};
    (check?.questions || []).forEach((q, i) => {
      perArea[q.area] = perArea[q.area] || { c: 0, t: 0 };
      perArea[q.area].t += 1;
      if (checkPicks[i] === q.answer) perArea[q.area].c += 1;
    });
    Object.entries(perArea).forEach(([area, v]) => {
      (v.c / v.t >= 0.5 ? strong : weak).push(area);
    });
    apiFetch('/onboarding/recommend-paths', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: picked,
        areas,
        goal: answers.goal,
        situation: answers.situation,
        knowledge: answers.knowledge,
        score: checkPicks.filter((p, i) => p === (check?.questions[i]?.answer)).length,
        of: (check?.questions || []).length,
        strong,
        weak,
      }),
    })
      .then((res) => {
        setAiPaths(res);
        const best = res.paths.find((p) => p.best);
        if (best) setRolePick(best.name);
        setStepIndex(steps.indexOf('paths'));
      })
      .catch((err) => setPathsErr(err.message || 'The comparison didn’t come through — go back and try again.'))
      .finally(() => setPathsBusy(false));
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function submit() {
    if (save === 'saving') return;
    setSave('saving');
    let email = null;
    try { email = localStorage.getItem('quadly:email'); } catch { /* ignore */ }
    const score = (check?.questions || []).reduce((n, q, i) => n + (checkPicks[i] === q.answer ? 1 : 0), 0);
    const of = (check?.questions || []).length || 5;
    apiFetch('/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        path: picked,
        goal: answers.goal,
        situation: answers.situation,
        knowledge: areas.length ? areas.join(', ') + (topicsText.trim() ? ' + topics: ' + topicsText.trim() : '') : (answers.knowledge || topicsText || 'Nothing yet — starting from zero'),
        gauge: { score, of },
        roleInterest: rolePick || 'Not set',
        topics: topicsText,
        checkSource: check?.source || 'fallback',
      }),
    })
      .then(() => {
        setSave('saved');
        playPing(); // the walk into the Home — the flow's biggest dopamine moment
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

  // ---- derived ----
  const checkTotal = check?.questions?.length || 5;
  const score = (check?.questions || []).reduce((n, q, i) => n + (checkPicks[i] === q.answer ? 1 : 0), 0);
  const currentDiag = check?.questions?.[checkIndex] ?? null;
  const currentPhase = phaseFor(step);
  const currentPhaseIdx = PHASES.findIndex((p) => p.id === currentPhase);

  return (
    <main className="ob2">
      {/* ---- top bar: brand + the numbered stepper + the time expectation ---- */}
      <header className="ob2-top">
        <a className="ob2-brand" href="/" aria-label="Quadly home"><Logo /></a>
        <nav className="ob2-steps" aria-label="Setup progress">
          {PHASES.map((p, i) => {
            const state = i < currentPhaseIdx ? ' is-done' : i === currentPhaseIdx ? ' is-now' : '';
            return (
              <span key={p.id} className={`ob2-stepchip${state}`}>
                <span className="ob2-stepchip__num">{i < currentPhaseIdx ? '✓' : i + 1}</span>
                {p.label}
              </span>
            );
          })}
        </nav>
        <span className="ob2-time">Takes ~2 minutes</span>
      </header>

      {/* ---- the floating card: one step at a time, Didit-style ---- */}
      <div className="ob2-card" key={stepIndex} ref={stageRef}>

        {/* ---- intro: the bar opens the two tracks; clicking one enters it ---- */}
        {step === 'intro' && (
          <section className="ob2-step" aria-label="The two tracks">
            <p className="ob2__count">Before we start</p>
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
                      <button type="button" className="ob2-cta" onClick={() => go('preview')}>
                        Start the {TRACKS.find((t) => t.id === picked).name} track →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---- the path preview: here's what happens next (Anchor-style) ---- */}
        {step === 'preview' && (
          <section className="ob2-step" aria-label="What happens next">
            <p className="ob2__count">Your path</p>
            <h1 className="ob2__q">Here’s what happens next.</h1>
            <p className="ob2__sub">
              Four short steps — about two minutes, and the dashboard opens.
            </p>

            <div className="ob2-nextbar" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={`ob2-nextbar__seg${n === 1 ? ' is-now' : ''}`} />
              ))}
            </div>

            <div className="ob2-nextsteps">
              <div className="ob2-nextstep">
                <span className="ob2-nextstep__btn is-solid">Your goal</span>
                <p>What you want from this — the plan bends around it.</p>
              </div>
              <div className="ob2-nextstep">
                <span className="ob2-nextstep__btn is-ghost">Your background</span>
                <p>Where you are today — college, graduate, switching fields.</p>
              </div>
              <div className="ob2-nextstep">
                <span className="ob2-nextstep__btn is-ghost">A skill check</span>
                <p>
                  5 quick questions built by the AI on what you already know —
                  type topics like port scanning and it checks those, not
                  something generic.
                </p>
              </div>
              <div className="ob2-nextstep">
                <span className="ob2-nextstep__btn is-ghost">Your role paths</span>
                <p>The roles the market actually rewards for you — salary, competition, Japan.</p>
              </div>
            </div>

            <button type="button" className="ob2-cta" onClick={() => go('goal')}>
              Let’s go →
            </button>
          </section>
        )}

        {/* ---- Q1: goal (path-aware) ---- */}
        {step === 'goal' && options && (
          <section className="ob2-step" aria-label="Your goal">
            <p className="ob2__count">Question 1 of 4</p>
            <h1 className="ob2__q">What’s your goal?</h1>
            <p className="ob2__sub">On the {pickedTrack?.name} track — pick the one that’s most true.</p>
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
            </div>
            <button type="button" className="ob2-cta" disabled={!answers.goal} onClick={next}>Continue</button>
          </section>
        )}

        {/* ---- the dopamine micro-quiz: spot the phish ---- */}
        {step === 'micro' && (
          <section className="ob2-step" aria-label="Quick break — spot the phish">
            <p className="ob2__count">Quick break — 10 seconds</p>
            <h1 className="ob2__q">Which email is the phish?</h1>
            <p className="ob2__sub">Tap one. Trust your gut — this is what the job feels like.</p>
            <div className="ob2-phish">
              <button
                type="button"
                className={`ob2-phish__mail is-a${phishPick === 'a' ? ' is-pick' : ''}`}
                onClick={() => { playPing(); setPhishPick('a'); }}
              >
                <span className="ob2-phish__from">security@yourbank-verify.ru</span>
                <span className="ob2-phish__subj">URGENT — verify your password now</span>
                <span className="ob2-phish__body">Your account will be locked in 24 hours unless you confirm your password on our secure page.</span>
              </button>
              <button
                type="button"
                className={`ob2-phish__mail is-b${phishPick === 'b' ? ' is-pick' : ''}`}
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
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
            </div>
            {phishPick && (
              <button type="button" className="ob2-cta" onClick={next}>Continue</button>
            )}
          </section>
        )}

        {/* ---- Q2: situation ---- */}
        {step === 'situation' && (
          <section className="ob2-step" aria-label="Your current situation">
            <p className="ob2__count">Question 2 of 4</p>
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
            </div>
            <button type="button" className="ob2-cta" disabled={!answers.situation} onClick={next}>Continue</button>
          </section>
        )}

        {/* ---- Q3: knowledge, strictly relevant to the path ---- */}
        {step === 'knowledge' && options && (
          <section className="ob2-step" aria-label="What you already know">
            <p className="ob2__count">Question 3 of 4</p>
            <h1 className="ob2__q">What do you already know?</h1>
            <p className="ob2__sub">
              {pickedTrack?.name} only — tap every area you know something about,
              or start from zero. The AI calibrates your skill check to exactly
              this.
            </p>

            <div className="ob2-areas" role="group" aria-label="Areas you know">
              <button
                type="button"
                className={`ob2-area${areas.length === 0 ? ' is-zero' : ''}`}
                onClick={() => setAreas([])}
              >
                Nothing yet — start from zero
              </button>
              {options.areas.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  aria-pressed={areas.includes(a.key)}
                  className={`ob2-area${areas.includes(a.key) ? ' is-on' : ''}`}
                  onClick={() => setAreas((ar) => (ar.includes(a.key) ? ar.filter((x) => x !== a.key) : [...ar, a.key]))}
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
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
              />
            </div>

            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
            </div>
            <button type="button" className="ob2-cta" onClick={next}>Continue</button>
          </section>
        )}

        {/* ---- the AI builds the skill check ---- */}
        {step === 'genq' && (
          <section className="ob2-step" aria-label="Creating your questions">
            <p className="ob2__count">The skill check</p>
            <h1 className="ob2__q">Now we are going to do a small skill check.</h1>
            <div className="ob2-loading" role="status" aria-live="polite">
              <span className="ob2-spinner" aria-hidden="true" />
              <p className="ob2-loading__label">Just wait while we are creating the questions — personalised to your answers.</p>
              <p className="ob2-loading__note">Real time — usually a few seconds, never more than ten.</p>
            </div>
            {checkErr ? <p className="ob2__save is-err" role="alert">{checkErr}</p> : null}
          </section>
        )}

        {/* ---- the AI-built skill check ---- */}
        {checkIndex >= 0 && currentQ && (
          <section className="ob2-step" aria-label={currentQ.q}>
            <p className="ob2__count">Skill check — {checkIndex + 1} of {checkTotal}</p>
            <h1 className="ob2__q">{currentQ.q}</h1>
            <div className="ob2-rows" role="radiogroup" aria-label={currentQ.q}>
              {currentQ.options.map((o, oi) => (
                <button key={o} type="button" role="radio" aria-checked={checkPicks[checkIndex] === oi}
                  className={`ob2-row${checkPicks[checkIndex] === oi ? ' is-on' : ''}`} onClick={() => { playPing(); setCheckPicks((p) => { const n = [...p]; n[checkIndex] = oi; return n; }); }}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
            </div>
            <button type="button" className="ob2-cta" disabled={checkPicks[checkIndex] === undefined} onClick={next}>Continue</button>
          </section>
        )}

        {/* ---- the AI reads the market: 3 paths + the verdict ---- */}
        {step === 'genpaths' && (
          <section className="ob2-step" aria-label="Comparing the paths">
            <p className="ob2__count">Reading the market for you</p>
            <h1 className="ob2__q">Three paths. One honest answer.</h1>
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
            <p className="ob2__count">Your paths</p>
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
            </div>
            <button type="button" className="ob2-cta" onClick={next}>Continue</button>
          </section>
        )}

        {/* ---- done ---- */}
        {step === 'done' && (
          <section className="ob2-step" aria-label="All set">
            <p className="ob2__count">All set</p>
            <h1 className="ob2__q">You’re in.</h1>
            <p className="ob2__sub">
              Everything is saved to your profile on the {pickedTrack?.name} track.
              Your skill check ({score}/{checkTotal}) tunes where your personalised
              plan starts.
            </p>
            <p className={`ob2__save ${save === 'error' ? 'is-err' : ''}`}>
              {save === 'saving' && 'Saving…'}
              {save === 'saved' && 'Saved ✓'}
              {save === 'error' && saveMsg}
            </p>
            <button
              type="button"
              className="ob2-cta"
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
