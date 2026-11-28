import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';

/* The path-based AI onboarding. The intro bar opens the two tracks; clicking
   a track shows its one-line future + Start, and enters THAT track's flow:
   goal → situation → knowledge (path-only) → the AI builds a personalised
   5-question skill check in real time (spinner, hard 10s budget) → the AI
   compares 3 paths against the market and answers "which one is better" →
   done. The dashboard gates on onboarding: no completed setup, no entry. */

// The goal + knowledge option lists are static UI content; the skill-check
// questions and the 3-path comparison come from the AI endpoint per student.
const PATH_OPTIONS = {
  cyber: {
    goals: ['Get hired in security', 'Getting freelance side income', 'Grow into a security engineer role', 'Just exploring for now'],
    knowledge: ['Nothing yet — start from zero', 'A little HTML / web basics', 'Some networking', 'I know some scripting'],
  },
  aiml: {
    goals: ['Build AI products', 'Getting freelance side income', 'Automate my current work', 'Just exploring for now'],
    knowledge: ['Nothing yet — start from zero', 'A little Python', 'Data & spreadsheets', 'Built small automations'],
  },
};

const TRACKS = [
  { id: 'cyber', index: '01', name: 'Cybersecurity', line: 'You defend systems — hunting what’s real in the noise. In the future, that potential only grows.' },
  { id: 'aiml', index: '02', name: 'AI & ML', line: 'You build automations and testing — so in the future, you have the potential to build AI.' },
];

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [barOpen, setBarOpen] = useState(false);
  const [picked, setPicked] = useState(null); // 'cyber' | 'aiml' once the bar choice is made
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '' });
  const [check, setCheck] = useState(null); // { questions, source } — built by the AI
  const [checkPicks, setCheckPicks] = useState([]); // chosen indices per question
  const [checkBusy, setCheckBusy] = useState(false);
  const [checkErr, setCheckErr] = useState('');
  const [aiPaths, setAiPaths] = useState(null); // { verdict, paths: [3], source }
  const [pathsBusy, setPathsBusy] = useState(false);
  const [pathsErr, setPathsErr] = useState('');
  const [save, setSave] = useState('idle');
  const [saveMsg, setSaveMsg] = useState('');
  const stageRef = useRef(null);

  const pickedTrack = picked ? TRACKS.find((t) => t.id === picked) : null;
  const options = picked ? PATH_OPTIONS[picked] : null;

  // The step list is STABLE the moment a track is picked — it never rebuilds,
  // so no setStepIndex can ever slide against a different list. The five
  // checks always run: the AI calibrates them to the knowledge level.
  const steps = useMemo(() => (
    picked
      ? ['intro', 'goal', 'situation', 'knowledge', 'genq',
         'check-0', 'check-1', 'check-2', 'check-3', 'check-4',
         'genpaths', 'paths', 'done']
      : ['intro']
  ), [picked]);

  const step = steps[stepIndex] ?? 'intro';
  const checkIndex = step.startsWith('check-') ? Number(step.split('-')[1]) : -1;
  const currentQ = check?.questions?.[checkIndex] ?? null;

  useEffect(() => { document.title = 'Quadly — Setup'; }, []);

  // Motion: every step settles in; the bar open slides; reduced motion gets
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

  // Clicking a track shows its one-line future; Start enters that flow.
  function choosePath(id) {
    setPicked(id);
  }

  // The AI builds the personalised skill check the moment the three
  // answers exist. The server holds itself to the 10-second budget.
  useEffect(() => {
    if (step !== 'genq' || check || checkBusy) return;
    setCheckBusy(true);
    apiFetch('/onboarding/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: picked, ...answers }),
    })
      .then((res) => {
        setCheck({ questions: res.questions, source: res.source });
        setStepIndex(steps.indexOf('check-0'));
      })
      .catch((err) => setCheckErr(err.message || 'The questions didn’t build — go back and try again.'))
      .finally(() => setCheckBusy(false));
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // The AI reads everything, compares the 3 paths against the market, and
  // answers "which one is better" — the best one starts preselected.
  useEffect(() => {
    if (step !== 'genpaths' || aiPaths || pathsBusy) return;
    setPathsBusy(true);
    apiFetch('/onboarding/recommend-paths', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: picked, ...answers }),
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

  const [rolePick, setRolePick] = useState(null); // the chosen path name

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
        knowledge: answers.knowledge,
        gauge: { score, of },
        roleInterest: rolePick || aiPaths?.paths.find((p) => p.best)?.name || 'Not set',
        checkSource: check?.source || 'fallback',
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

  // ---- derived ----
  const checkTotal = check?.questions?.length || 5;
  const score = (check?.questions || []).reduce((n, q, i) => n + (checkPicks[i] === q.answer ? 1 : 0), 0);

  return (
    <main className="ob2">
      <p className="ob2__count">
        {step === 'intro' && 'Before we start'}
        {step === 'goal' && 'Question 1 of 4'}
        {step === 'situation' && 'Question 2 of 4'}
        {step === 'knowledge' && 'Question 3 of 4'}
        {checkIndex >= 0 && `Skill check — ${checkIndex + 1} of ${checkTotal}`}
        {step === 'genq' && 'Creating your questions'}
        {step === 'genpaths' && 'Reading the market for you'}
        {step === 'paths' && 'The 3 paths'}
        {step === 'done' && 'All set'}
      </p>

      <div className="ob2__stage" key={step} ref={stageRef}>
        {/* ---- intro: the bar opens the two paths; clicking one enters it ---- */}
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
                      <button type="button" className="ob2-cta" onClick={() => go('goal')}>
                        Start the {TRACKS.find((t) => t.id === picked).name} track →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---- Q1: goal (path-aware) ---- */}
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

        {/* ---- Q3: knowledge, strictly relevant to the path ---- */}
        {step === 'knowledge' && options && (
          <section className="ob2-step" aria-label="What you already know">
            <h1 className="ob2__q">What do you already know?</h1>
            <p className="ob2__sub">
              {pickedTrack?.name} only — be honest. The AI calibrates your skill
              check to exactly this level.
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label="What you already know">
              {options.knowledge.map((k) => (
                <button key={k} type="button" role="radio" aria-checked={answers.knowledge === k}
                  className={`ob2-row${answers.knowledge === k ? ' is-on' : ''}`} onClick={() => setAnswers((a) => ({ ...a, knowledge: k }))}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{k}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={!answers.knowledge} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- the AI builds the skill check ---- */}
        {step === 'genq' && (
          <section className="ob2-step" aria-label="Creating your questions">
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
            <h1 className="ob2__q">{currentQ.q}</h1>
            <p className="ob2__sub">
              Question {checkIndex + 1} of {checkTotal}
              {check?.source === 'ai' ? ' · built for you' : ''}
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label={currentQ.q}>
              {currentQ.options.map((o, oi) => (
                <button key={o} type="button" role="radio" aria-checked={checkPicks[checkIndex] === oi}
                  className={`ob2-row${checkPicks[checkIndex] === oi ? ' is-on' : ''}`} onClick={() => setCheckPicks((p) => { const n = [...p]; n[checkIndex] = oi; return n; })}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={checkPicks[checkIndex] === undefined} onClick={next}>Next →</button>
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
