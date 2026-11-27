import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';

/* The new onboarding: first a clean, honest screen about the field itself —
   why cybersecurity, what you'll actually touch (HTML, networking, Linux,
   scripting), the chances, and the future — revealed when they click the
   card. Then four questions: goal, current situation, what they already
   know, and the role that pulls them. Answers save to the real profile
   through POST /api/onboarding; nothing fakes a step. */

const STEPS = ['intro', 'goal', 'situation', 'knowledge', 'role', 'done'];

const QUESTIONS = [
  {
    id: 'goal',
    step: 'goal',
    title: 'What’s your goal?',
    hint: 'Pick the one that’s most true — you can change it later.',
    options: [
      'Get hired in security',
      'Freelance / side income',
      'Level up my current job',
      'Just exploring for now',
    ],
  },
  {
    id: 'situation',
    step: 'situation',
    title: 'What’s your current situation?',
    hint: 'No judgement — the plan is built around where you are.',
    options: [
      'Still in college',
      'Final year',
      'Graduated, job hunting',
      'Working — switching fields',
    ],
  },
  {
    id: 'knowledge',
    step: 'knowledge',
    title: 'What do you already know?',
    hint: '“Nothing yet” is a perfectly good answer — day 1 starts there.',
    options: [
      'Nothing yet — start from zero',
      'A little HTML / web basics',
      'Some networking',
      'I know some scripting',
    ],
  },
  {
    id: 'roleInterest',
    step: 'role',
    title: 'Which role pulls you?',
    hint: 'Not sure yet counts — we show you what each one actually does.',
    options: [
      'SOC analyst — the defence',
      'Penetration tester — the offence',
      'Security + AI automation',
      'Not sure yet — show me',
    ],
  },
];

const FIELD_BY_STEP = { goal: 'goal', situation: 'situation', knowledge: 'knowledge', role: 'roleInterest' };

// The three tracks — each tab inspects the stack and career trajectory.
const TOOLS = [
  {
    id: 'cyber',
    name: 'Cybersecurity',
    tag: 'Defend systems',
    thesis: 'You work the queue inside a security operations team: alerts come in, you judge what is real, and you shut it down — on the record. The automations you build clear the repeat work; the call stays yours.',
    stack: ['HTTP & Web', 'Networking', 'Linux', 'Python'],
    roles: 'SOC Analyst, Security Engineer',
    outlook: '+33% growth (3.5M+ open roles)',
  },
  {
    id: 'ai',
    name: 'AI',
    tag: 'Direct models',
    thesis: 'You make the machine useful — wiring context, triggers and checks so repetitive work runs itself. The craft is judgement over the model: direct it, verify it, own the output.',
    stack: ['Prompting', 'Agents', 'Triggers', 'Python'],
    roles: 'AI Automation Engineer, AI Ops',
    outlook: '+40% demand (WEF fastest-growing)',
  },
  {
    id: 'ml',
    name: 'ML',
    tag: 'Train models',
    thesis: 'You teach machines to see patterns — and you learn when they’re wrong. Enough depth to read a model’s output and trust the right things; none of the PhD theatre.',
    stack: ['Data basics', 'Train vs. test', 'Confidence', 'Python'],
    roles: 'ML Engineer, Data Scientist',
    outlook: '+34% growth (WEF fastest-growing)',
  },
];

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [tool, setTool] = useState('cyber'); // cybersecurity leads
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '', roleInterest: '' });
  const [save, setSave] = useState('idle'); // idle | saving | saved | error
  const [saveMsg, setSaveMsg] = useState('');

  const step = STEPS[stepIndex];

  useEffect(() => { document.title = 'Quadly — Setup'; }, []);

  function go(next) {
    setStepIndex(Math.max(0, Math.min(STEPS.length - 1, STEPS.indexOf(next))));
  }

  function pick(questionStep, value) {
    const field = FIELD_BY_STEP[questionStep];
    setAnswers((a) => ({ ...a, [field]: value }));
    leaveTimer.current = setTimeout(() => go(STEPS[STEPS.indexOf(questionStep) + 1]), 260);
  }

  function submit() {
    if (save === 'saving') return;
    setSave('saving');
    let email = null;
    try { email = localStorage.getItem('quadly:email'); } catch { /* ignore */ }
    apiFetch('/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, ...answers }),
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

  // The answers save themselves the moment the last question is answered —
  // the button below is only the door out.
  useEffect(() => {
    if (step === 'done' && save === 'idle') submit();
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = QUESTIONS.find((x) => x.step === step);

  return (
    <main className="ob2">
      <p className="ob2__count">
        {step === 'intro' ? 'Before we start' : `Question ${stepIndex} of 4`}
      </p>

      <div className="ob2__stage" key={step}>
        {/* ---- the intro screen: three tracks, inspect before you commit ---- */}
        {step === 'intro' && (
          <section className="ob2-step" aria-label="The three tracks">
            <h1 className="ob2__q">Three tools. One job.</h1>
            <p className="ob2__sub">Choose a track to inspect the stack and career trajectory.</p>

            <div className="ob2-tabs" role="tablist" aria-label="The three tracks">
              {TOOLS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tool === t.id}
                  className={`ob2-tab${tool === t.id ? ' is-on' : ''}`}
                  onClick={() => setTool(t.id)}
                >
                  <span className="ob2-tab__prefix">{String(i + 1).padStart(2, '0')}</span>
                  <span className="ob2-tab__name">{t.name}</span>
                  <span className="ob2-tab__tag">{t.tag}</span>
                </button>
              ))}
            </div>

            {TOOLS.filter((t) => t.id === tool).map((t) => (
              <div className="ob2-detail" role="note" key={t.id}>
                <div className="ob2-detail__left">
                  <p className="ob2-detail__thesis">{t.thesis}</p>
                  <div className="ob2-stack">
                    {t.stack.map((x) => <span key={x} className="ob2-stack__tag">{x}</span>)}
                  </div>
                </div>
                <div className="ob2-detail__right">
                  <div className="ob2-kv">
                    <span className="ob2-kv__k">Target roles</span>
                    <span className="ob2-kv__v">{t.roles}</span>
                  </div>
                  <div className="ob2-kv">
                    <span className="ob2-kv__k">10-yr outlook</span>
                    <span className="ob2-kv__v">{t.outlook}</span>
                  </div>
                </div>
              </div>
            ))}

            {TOOLS.filter((t) => t.id === tool).map((t) => (
              <button key={t.id} type="button" className="ob2-cta" onClick={() => go('goal')}>
                Initialize {t.name} Track →
              </button>
            ))}
          </section>
        )}

        {/* ---- the four questions ---- */}
        {q && (
          <section className="ob2-step" aria-label={q.title}>
            <h1 className="ob2__q">{q.title}</h1>
            <p className="ob2__sub">{q.hint}</p>
            <div className="ob2__chips" role="radiogroup" aria-label={q.title}>
              {q.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={answers[FIELD_BY_STEP[q.step]] === o}
                  className={`ob2-chip${answers[FIELD_BY_STEP[q.step]] === o ? ' is-on' : ''}`}
                  onClick={() => pick(q.step, o)}
                >
                  {o}
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={() => go(STEPS[stepIndex - 1])}>
                ← Back
              </button>
            </div>
          </section>
        )}

        {/* ---- done ---- */}
        {step === 'done' && (
          <section className="ob2-step" aria-label="All set">
            <h1 className="ob2__q">You’re in.</h1>
            <p className="ob2__sub">
              Your answers are saved to your profile. Your dashboard opens next —
              it’s a blank slate for now; the work arrives with the next build.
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
              {save === 'saving' && 'Saving…'}
              {save === 'idle' && 'Saving…'}
              {save === 'saved' && 'Open my dashboard'}
              {save === 'error' && 'Retry saving'}
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
