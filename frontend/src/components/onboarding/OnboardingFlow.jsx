import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';

/* The AI onboarding. The intro bar opens the two tracks; clicking a track
   enters THAT track's flow: goal → situation → knowledge → the AI builds a
   personalised 5-question skill check in real time (spinner while it works,
   hard 10s budget server-side) → the AI selects the role that applies to
   the student, with the salary/market/Japan picture → done.
   Everything runs through the configured LLM; a deterministic engine takes
   over instantly when the model is unavailable. */

// The goal + knowledge option lists are static UI content; the skill-check
// questions and the role come from the AI endpoint per student.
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
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '' });
  const [check, setCheck] = useState(null); // { questions, source } — built by the AI
  const [checkPicks, setCheckPicks] = useState([]); // chosen indices per question
  const [checkBusy, setCheckBusy] = useState(false);
  const [checkErr, setCheckErr] = useState('');
  const [aiRole, setAiRole] = useState(null); // { role: { name, salary, market, japan, why }, source }
  const [roleBusy, setRoleBusy] = useState(false);
  const [roleErr, setRoleErr] = useState('');
  const [save, setSave] = useState('idle');
  const [saveMsg, setSaveMsg] = useState('');
  const stageRef = useRef(null);

  const pathData = picked ? TRACKS.find((t) => t.id === picked) : null;
  const options = picked ? PATH_OPTIONS[picked] : null;

  // The step list is dynamic: the AI builds 5 questions, so five skill steps
  // exist once they are generated.
  const steps = useMemo(() => {
    const flow = ['intro'];
    if (picked) {
      flow.push('goal', 'situation', 'knowledge', 'genq');
      const n = check?.questions?.length || 5;
      for (let i = 0; i < n; i++) flow.push(`skill-${i}`);
      flow.push('genrole', 'role', 'done');
    }
    return flow;
  }, [picked, check]);

  const step = steps[stepIndex] ?? 'intro';
  const skillIndex = step.startsWith('skill-') ? Number(step.split('-')[1]) : -1;
  const currentQ = check?.questions?.[skillIndex] ?? null;
  const questionTotal = 4 + (check?.questions?.length || 5); // 4 questions + the skill check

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
        setStepIndex(steps.indexOf('skill-0'));
      })
      .catch((err) => setCheckErr(err.message || 'The questions didn’t build — go back and try again.'))
      .finally(() => setCheckBusy(false));
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // The AI reads everything and selects the role that applies.
  useEffect(() => {
    if (step !== 'genrole' || aiRole || roleBusy) return;
    setRoleBusy(true);
    apiFetch('/onboarding/select-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: picked, ...answers }),
    })
      .then((res) => {
        setAiRole(res);
        setStepIndex(steps.indexOf('role'));
      })
      .catch((err) => setRoleErr(err.message || 'The role didn’t come through — go back and try again.'))
      .finally(() => setRoleBusy(false));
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
        knowledge: answers.knowledge,
        gauge: { score, of },
        roleInterest: aiRole?.role?.name || 'Not set',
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

  const Spinner = ({ label }) => (
    <div className="ob2-loading" role="status" aria-live="polite">
      <span className="ob2-spinner" aria-hidden="true" />
      <p className="ob2-loading__label">{label}</p>
      <p className="ob2-loading__note">Real time — usually a few seconds, never more than ten.</p>
    </div>
  );

  return (
    <main className="ob2">
      <p className="ob2__count">
        {step === 'intro' && 'Before we start'}
        {step === 'goal' && 'Question 1 of 4'}
        {step === 'situation' && 'Question 2 of 4'}
        {step === 'knowledge' && 'Question 3 of 4'}
        {skillIndex >= 0 && `Skill check — ${skillIndex + 1} of ${check?.questions?.length || 5}`}
        {step === 'genq' && 'Creating your questions'}
        {step === 'genrole' && 'Reading your answers'}
        {step === 'role' && 'The role that applies to you'}
        {step === 'done' && 'All set'}
      </p>

      <div className="ob2__stage" key={stepIndex} ref={stageRef}>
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

        {/* ---- Q1: goal (path-aware) ---- */}
        {step === 'goal' && pathData && (
          <section className="ob2-step" aria-label="Your goal">
            <h1 className="ob2__q">What’s your goal?</h1>
            <p className="ob2__sub">
              On the {pathData.name} track — pick the one that’s most true.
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
        {step === 'knowledge' && pathData && (
          <section className="ob2-step" aria-label="What you already know">
            <h1 className="ob2__q">What do you already know?</h1>
            <p className="ob2__sub">
              {pathData.name} only — be honest. The AI uses this to build your
              skill check at exactly the right level.
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label="What you already know">
              {['Nothing yet — start from zero', 'A little HTML / web basics', 'Some networking', 'I know some scripting'].map((o) => (
                <button key={o} type="button" role="radio" aria-checked={answers.knowledge === o}
                  className={`ob2-row${answers.knowledge === o ? ' is-on' : ''}`} onClick={() => setAnswers((a) => ({ ...a, knowledge: o }))}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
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
            <Spinner label="Just wait while we are creating the questions — personalised to your answers." />
            {checkErr ? <p className="ob2__save is-err" role="alert">{checkErr}</p> : null}
          </section>
        )}

        {/* ---- the AI-built skill check ---- */}
        {skillIndex >= 0 && currentQ && (
          <section className="ob2-step" aria-label={currentQ.q}>
            <h1 className="ob2__q">{currentQ.q}</h1>
            <p className="ob2__sub">
              Question {skillIndex + 1} of {check.questions.length}
              {check.source === 'ai' ? ' · built for you' : ''}
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label={currentQ.q}>
              {currentQ.options.map((o, oi) => (
                <button key={o} type="button" role="radio" aria-checked={checkPicks[skillIndex] === oi}
                  className={`ob2-row${checkPicks[skillIndex] === oi ? ' is-on' : ''}`} onClick={() => setCheckPicks((p) => { const n = [...p]; n[skillIndex] = oi; return n; })}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={checkPicks[skillIndex] === undefined} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- the AI selects the role ---- */}
        {step === 'genrole' && (
          <section className="ob2-step" aria-label="Selecting your role">
            <h1 className="ob2__q">Reading everything you told us.</h1>
            <Spinner label="Selecting the role that applies to you — based on your goal, your situation, and what you already know." />
            {roleErr ? <p className="ob2__save is-err" role="alert">{roleErr}</p> : null}
          </section>
        )}

        {/* ---- the role that applies ---- */}
        {step === 'role' && aiRole && (
          <section className="ob2-step" aria-label="The role that applies to you">
            <h1 className="ob2__q">{aiRole.role.name}</h1>
            <p className="ob2__sub">{aiRole.role.why}</p>

            <div className="ob2-dopamine" role="note">
              <p className="ob2-dopamine__kicker">The real picture</p>
              <div className="ob2-dopamine__grid">
                <div className="ob2-kv">
                  <span className="ob2-kv__k">Salary range</span>
                  <span className="ob2-kv__v">{aiRole.role.salary}</span>
                </div>
                <div className="ob2-kv">
                  <span className="ob2-kv__k">Opportunities</span>
                  <span className="ob2-kv__v">{aiRole.role.market}</span>
                </div>
                <div className="ob2-kv">
                  <span className="ob2-kv__k">Chances in Japan</span>
                  <span className="ob2-kv__v">{aiRole.role.japan}</span>
                </div>
              </div>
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
              Everything is saved to your profile on the {pathData?.name} track.
              Your knowledge check ({(check?.questions || []).length ? `${(check?.questions || []).reduce((n, q, i) => n + (checkPicks[i] === q.answer ? 1 : 0), 0)}/${check.questions.length}` : '—'})
              tunes where your personalised plan starts.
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
