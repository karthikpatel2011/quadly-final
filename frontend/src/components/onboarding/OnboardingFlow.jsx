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

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [revealed, setRevealed] = useState(false);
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
        {/* ---- the intro screen: click the card, get the honest picture ---- */}
        {step === 'intro' && (
          <section className="ob2-step" aria-label="Why cybersecurity">
            <h1 className="ob2__q">Why cybersecurity?</h1>
            <p className="ob2__sub">
              One click, the honest picture — what the work is, what you’ll
              touch, what the chances are, and where it’s going.
            </p>

            <button
              type="button"
              className={`ob2-card${revealed ? ' is-open' : ''}`}
              onClick={() => setRevealed(true)}
              aria-expanded={revealed}
            >
              <span className="ob2-card__mark">🛡</span>
              <span className="ob2-card__name">Cybersecurity</span>
              <span className="ob2-card__cta">{revealed ? 'The honest picture, below' : 'Click to see the honest picture'}</span>
            </button>

            {revealed && (
              <div className="ob2-info" role="note">
                <section className="ob2-info__block">
                  <h2>Why cybersecurity</h2>
                  <p>
                    Every company runs computers; every computer needs defending.
                    The work is judgement — spotting what’s wrong, deciding what
                    matters — which is exactly the part AI can’t do alone. AI
                    becomes your tool; the calls stay yours. That’s why these jobs
                    don’t automate away.
                  </p>
                </section>
                <section className="ob2-info__block">
                  <h2>What you’ll actually touch</h2>
                  <p>
                    HTML and how the web works. Networking basics. Linux and the
                    terminal. A scripting language (Python). Logs and SIEM tools.
                    And the AI automations you build to kill the busy work.
                  </p>
                </section>
                <section className="ob2-info__block">
                  <h2>The chances</h2>
                  <p>
                    Entry roles hire at volume — SOC analyst (L1), security
                    analyst, IT with a security path. Millions of security jobs
                    sit unfilled worldwide, and India’s demand grows every year.
                  </p>
                </section>
                <section className="ob2-info__block">
                  <h2>The future</h2>
                  <p>
                    The US Bureau of Labor Statistics projects security-analyst
                    jobs to grow about 33% this decade — several times the
                    average job. AI makes defenders faster; it doesn’t replace
                    judgement. Expect demand to keep outpacing supply.
                  </p>
                </section>
              </div>
            )}

            <button
              type="button"
              className="ob2__go"
              disabled={!revealed}
              onClick={() => go('goal')}
            >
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
