import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';

/* The new onboarding: first a clean, honest screen about the field itself —
   why cybersecurity, what you'll actually touch (HTML, networking, Linux,
   scripting), the chances, and the future — revealed when they click the
   card. Then four questions: goal, current situation, what they already
   know, and the role that pulls them. Answers save to the real profile
   through POST /api/onboarding; nothing fakes a step. */

const STEPS = ['intro', 'goal', 'situation', 'knowledge', 'role', 'uikit', 'done'];

const QUESTIONS = [
  {
    id: 'goal',
    step: 'goal',
    title: 'What’s your goal?',
    hint: 'Pick the one that’s most true — you can change it later.',
    options: [
      'Getting a security job',
      'Getting freelance side income',
      'Growing in my current role',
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
  {
    id: 'uiKit',
    step: 'uikit',
    title: 'Do you want any UI kit?',
    hint: 'Compulsory — pick one. Yes packages our design system, dashboard and login system as a kit you can reuse.',
    options: ['Yes — include the UI kit', 'No — just the training'],
  },
];

const FIELD_BY_STEP = { goal: 'goal', situation: 'situation', knowledge: 'knowledge', role: 'roleInterest', uikit: 'uiKit' };

// The two tracks — kept deliberately simple: the bar opens, you click one,
// and it says one true sentence about the future.
const TRACKS = [
  { id: 'cyber', index: '01', name: 'Cybersecurity', line: 'You defend systems — hunting what’s real in the noise. In the future, that potential only grows.' },
  { id: 'aiml', index: '02', name: 'AI & ML', line: 'You build automations and testing — so in the future, you have the potential to build AI.' },
];

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [barOpen, setBarOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '', roleInterest: '', uiKit: '' });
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
  }

  function submit() {
    if (save === 'saving') return;
    setSave('saving');
    let email = null;
    try { email = localStorage.getItem('quadly:email'); } catch { /* ignore */ }
    apiFetch('/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, ...answers, uiKit: answers.uiKit === 'Yes — include the UI kit' }),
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
        {/* ---- the intro screen: the bar opens the two tracks ---- */}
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
                        onClick={() => setPicked(t.id)}
                      >
                        <span className="ob2-track__index">{t.index}</span>
                        <span className="ob2-track__name">{t.name}</span>
                      </button>
                    ))}
                  </div>
                  {picked && (
                    <p className="ob2-pickline">
                      {TRACKS.find((t) => t.id === picked).line}
                    </p>
                  )}
                </div>
              )}
            </div>

            {picked && (
              <button type="button" className="ob2-cta" onClick={() => go('goal')}>
                Continue →
              </button>
            )}
          </section>
        )}

        {/* ---- the four questions ---- */}
        {q && (
          <section className="ob2-step" aria-label={q.title}>
            <h1 className="ob2__q">{q.title}</h1>
            <p className="ob2__sub">{q.hint}</p>
            <div className="ob2-rows" role="radiogroup" aria-label={q.title}>
              {q.options.map((o) => {
                const on = answers[FIELD_BY_STEP[q.step]] === o;
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`ob2-row${on ? ' is-on' : ''}`}
                    onClick={() => pick(q.step, o)}
                  >
                    <span className="ob2-row__dot" aria-hidden="true" />
                    <span className="ob2-row__text">{o}</span>
                  </button>
                );
              })}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={() => go(STEPS[stepIndex - 1])}>
                ← Back
              </button>
              <button
                type="button"
                className="ob2__next"
                disabled={!answers[FIELD_BY_STEP[q.step]]}
                onClick={() => go(STEPS[stepIndex + 1])}
              >
                Next →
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
              {answers.uiKit === 'Yes — include the UI kit' && (
                <>
                  {' '}Your UI kit is included — it lives at{' '}
                  <a className="ob2__kitlink" href="/kit">/kit</a>.
                </>
              )}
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
