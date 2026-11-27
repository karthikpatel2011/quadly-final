import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';
import { Icon } from '../dashboard/icons.jsx';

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

// The three tools — each card opens the honest picture: why it matters,
// what you'll actually touch, the chances, and where it's going.
const TOOLS = [
  {
    id: 'cyber',
    name: 'Cybersecurity',
    icon: 'lock',
    line: 'Defend the systems everyone runs on.',
    why: 'Every company runs computers; every computer needs defending. The work is judgement — spotting what’s wrong, deciding what matters — the part AI can’t do alone. That’s why these jobs don’t automate away.',
    touch: ['HTML & the web', 'Networking', 'Linux + terminal', 'Python scripting', 'Logs & SIEM tools'],
    chances: 'SOC analyst (L1), security analyst, IT with a security path — roles hiring at volume, with millions of security jobs unfilled worldwide.',
    future: 'Security-analyst jobs are projected to grow about 33% this decade (US BLS) — several times the average. AI makes defenders faster; demand keeps outpacing supply.',
  },
  {
    id: 'ai',
    name: 'AI',
    icon: 'sparkle',
    line: 'Direct the machine; keep the judgement.',
    why: 'AI is the new electricity of work: whatever your field, the person who can direct AI outpaces the person who can’t. The skill isn’t one clever prompt — it’s giving context, asking for plans, and verifying everything.',
    touch: ['Context & prompting', 'AI agents', 'Automation triggers', 'Reviewing output', 'Wiring the tools'],
    chances: 'Every role now lists “works with AI” — analysts, developers, marketers. The advantage compounds early and shows in everything you ship.',
    future: 'AI-assisted work is becoming the default. The scarce skill is judgement over the machine — learn to direct it now and every tool after this one is easier.',
  },
  {
    id: 'ml',
    name: 'ML',
    icon: 'target',
    line: 'Patterns from data — no PhD required.',
    why: 'Machine learning is what’s under the hood of AI: patterns learned from data. Knowing how models learn, what data they need, and when they’re wrong puts you ahead of most people in the room.',
    touch: ['Data basics', 'Train vs. test', 'Model confidence', 'Bad predictions', 'ML in security tools'],
    chances: 'ML literacy multiplies other roles — the analyst who understands a model’s output is rare, and rare gets paid.',
    future: 'Models keep getting cheaper to run; the scarce skill is applying them to real, messy problems — like the security tickets in your simulation.',
  },
];

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [tool, setTool] = useState('cyber'); // cybersecurity leads
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '', roleInterest: '' });
  const [save, setSave] = useState('idle'); // idle | saving | saved | error
  const [saveMsg, setSaveMsg] = useState('');
  const leaveTimer = useRef(null);
  const shellRef = useRef(null);

  const step = STEPS[stepIndex];
  const leaving = stepIndex < 0; // unused state guard kept simple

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
    <main className="ob2" ref={shellRef}>
      <p className="ob2__count">
        {step === 'intro' ? 'Before we start' : `Question ${stepIndex} of 4`}
      </p>

      <div className="ob2__stage" key={step}>
        {/* ---- the intro screen: three tools, click for the honest picture ---- */}
        {step === 'intro' && (
          <section className="ob2-step" aria-label="The three tools">
            <h1 className="ob2__q">Three tools. One job.</h1>
            <p className="ob2__sub">
              Click each one — the honest picture of what it is, what you’ll
              touch, and where it’s going.
            </p>

            <div className="ob2-tools" role="tablist" aria-label="The three tools">
              {TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tool === t.id}
                  className={`ob2-tool${tool === t.id ? ' is-on' : ''}`}
                  onClick={() => setTool(t.id)}
                >
                  <span className="ob2-tool__icon"><Icon name={t.icon} size={22} /></span>
                  <span className="ob2-tool__name">{t.name}</span>
                  <span className="ob2-tool__line">{t.line}</span>
                </button>
              ))}
            </div>

            {TOOLS.filter((t) => t.id === tool).map((t) => (
              <div className="ob2-info" role="note" key={t.id}>
                <p className="ob2-info__kicker">The honest picture — {t.name}</p>
                <section className="ob2-info__why">
                  <h2>Why {t.name}</h2>
                  <p>{t.why}</p>
                </section>
                <section className="ob2-info__touch">
                  <h2>What you’ll touch</h2>
                  <ul>
                    {t.touch.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </section>
                <div className="ob2-info__row">
                  <section className="ob2-info__stat">
                    <h2>The chances</h2>
                    <p>{t.chances}</p>
                  </section>
                  <section className="ob2-info__stat">
                    <h2>The future</h2>
                    <p>{t.future}</p>
                  </section>
                </div>
              </div>
            ))}

            <button type="button" className="ob2__go" onClick={() => go('goal')}>
              Looks good — ask me 4 things
            </button>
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
