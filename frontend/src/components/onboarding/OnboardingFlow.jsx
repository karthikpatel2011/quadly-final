import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import './onboarding.css';

/* The path-based onboarding. The intro bar opens the two tracks; clicking a
   track directs the student into THAT track's flow:
   goal → situation → knowledge → (5 small MCQs to gauge depth, skipped when
   they know nothing) → role (with salary, market and Japan dopamine shown
   on select; type-your-own supported) → UI kit → done.
   The dashboard gates on onboarding: no completed onboarding, no entry. */

const TRACKS = [
  { id: 'cyber', index: '01', name: 'Cybersecurity', line: 'You defend systems — hunting what’s real in the noise. In the future, that potential only grows.' },
  { id: 'aiml', index: '02', name: 'AI & ML', line: 'You build automations and testing — so in the future, you have the potential to build AI.' },
];

const PATHS = {
  cyber: {
    name: 'Cybersecurity',
    goals: [
      'Get hired in security',
      'Getting freelance side income',
      'Grow into a security engineer role',
      'Just exploring for now',
    ],
    knowledge: [
      { key: 'zero', label: 'Nothing yet — start from zero' },
      { key: 'web', label: 'A little HTML / web basics' },
      { key: 'networking', label: 'Some networking' },
      { key: 'scripting', label: 'I know some scripting' },
    ],
    mcqs: [
      { q: 'A page that looks like your bank asks you to “verify your password”. What is this?', options: ['Phishing', 'A security patch', 'A caching error'], answer: 0 },
      { q: 'What does two-factor authentication (2FA) add?', options: ['A faster login', 'A second proof of identity beyond the password', 'Encryption at rest'], answer: 1 },
      { q: 'Which port does HTTPS use by default?', options: ['22', '80', '443'], answer: 2 },
      { q: 'In a security team, what is a “cheat sheet”?', options: ['A list of leaked passwords', 'A quick-reference doc of commands and checks', 'A type of firewall'], answer: 1 },
      { q: 'What does SQL injection attack?', options: ['The Wi-Fi driver', 'The GPU', 'A database, through unsanitised input'], answer: 2 },
    ],
    roles: [
      { id: 'soc', name: 'SOC Analyst', forKeys: ['zero', 'web'], salary: '₹4–8 LPA entry (India) · $65–95k (US)', market: '24/7 SOCs hire at volume — the standard entry door into security.', japan: 'Strong — Japan’s security talent shortfall is measured in the tens of thousands.' },
      { id: 'seceng', name: 'Security Engineer', forKeys: ['networking'], salary: '₹6–12 LPA entry (India) · $90–130k (US)', market: 'Builds the defences the SOC runs on — early demand, senior path.', japan: 'Strong — enterprise security builds are accelerating.' },
      { id: 'pentest', name: 'Penetration Tester', forKeys: [], salary: '₹5–10 LPA entry (India) · $80–120k (US)', market: 'Offence skills stay scarce — every company wants its apps tested.', japan: 'Growing — Japanese firms are standing up red teams fast.' },
      { id: 'auto', name: 'Security + AI Automation', forKeys: ['scripting'], salary: '₹6–14 LPA (India) · $100–150k (US)', market: 'The rarest combo — teams need people who can automate the SOC.', japan: 'Premium — automation-first SOCs are the newest hires in Japan.' },
    ],
  },
  aiml: {
    name: 'AI & ML',
    goals: [
      'Build AI products',
      'Getting freelance side income',
      'Automate my current work',
      'Just exploring for now',
    ],
    knowledge: [
      { key: 'zero', label: 'Nothing yet — start from zero' },
      { key: 'python', label: 'A little Python' },
      { key: 'data', label: 'Data & spreadsheets' },
      { key: 'automations', label: 'Built small automations' },
    ],
    mcqs: [
      { q: 'What does “training” a model mean?', options: ['Compiling the code', 'Showing it data so it learns patterns', 'Charging the GPU'], answer: 1 },
      { q: 'An AI answer sounds confident but is wrong. That is called…', options: ['Overclocking', 'A cache hit', 'A hallucination'], answer: 2 },
      { q: 'What makes a good prompt?', options: ['The longest text possible', 'Context, a clear ask, and a way to verify', 'Writing it in capitals'], answer: 1 },
      { q: 'What is an automation “trigger”?', options: ['A firewall rule', 'A password', 'An event that starts a workflow — like a new email'], answer: 2 },
      { q: 'In ML, what is “ground truth”?', options: ['Verified real data used as the reference', 'A rumour', 'The exit node'], answer: 0 },
    ],
    roles: [
      { id: 'auto', name: 'AI Automation Engineer', forKeys: ['zero', 'automations'], salary: '₹5–12 LPA entry (India) · $90–140k (US)', market: 'Every company is automating something — the builders are scarce.', japan: 'Strong — Japanese enterprises are mid-DX-push and hiring builders.' },
      { id: 'mleng', name: 'ML Engineer', forKeys: ['python', 'data'], salary: '₹6–15 LPA entry (India) · $100–150k (US)', market: 'Consistently top of the fastest-growing-roles lists worldwide.', japan: 'Strong — ML hiring outpaces the local supply.' },
      { id: 'aiops', name: 'AI Ops Specialist', forKeys: [], salary: '₹5–11 LPA (India) · $85–130k (US)', market: 'Runs the AI the company already bought — the glue role.', japan: 'Growing fast as bought AI needs operators.' },
    ],
  },
};

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0); // 0 = intro screen
  const [barOpen, setBarOpen] = useState(false);
  const [picked, setPicked] = useState(null); // 'cyber' | 'aiml' once the bar choice is made
  const [answers, setAnswers] = useState({ goal: '', situation: '', knowledge: '' });
  const [gauge, setGauge] = useState([]); // chosen indices, one per MCQ
  const [role, setRole] = useState(null); // preset role id or typed string
  const [typedRole, setTypedRole] = useState('');
  const [uiKit, setUiKit] = useState(null);
  const [save, setSave] = useState('idle');
  const [saveMsg, setSaveMsg] = useState('');

  const path = picked ? PATHS[picked] : null;
  const knowNothing = /nothing/i.test(answers.knowledge || '');
  const pathData = picked ? PATHS[picked] : null;

  // The step list is dynamic: the gauge MCQs only exist when the student
  // knows something — strictly relevant to the path, per the plan.
  const steps = useMemo(() => {
    const flow = ['intro'];
    if (picked) {
      flow.push('goal', 'situation', 'knowledge', 'role', 'uikit');
      if (!knowNothing) {
        flow.push('skill-intro');
        pathData.mcqs.forEach((m, i) => flow.push(`check-${i}`));
      }
      flow.push('done');
    }
    return flow;
  }, [picked, knowNothing, pathData]);

  const step = steps[stepIndex] ?? 'intro';
  const stageRef = useRef(null);

  // Motion: every step settles in with the same ease — the flow feels alive
  // without ever getting in the way. Reduced motion gets none of it.
  useEffect(() => {
    if (!stageRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const els = stageRef.current.querySelectorAll('.ob2-step > *');
    gsap.fromTo(els, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06, clearProps: 'all' });
    return undefined;
  }, [step]);

  useEffect(() => {
    if (!barOpen || !stageRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.from(stageRef.current.querySelectorAll('.ob2-bar__open > *'), { opacity: 0, y: -10, duration: 0.35, ease: 'power2.out', stagger: 0.06, clearProps: 'all' });
    return undefined;
  }, [barOpen]);

  useEffect(() => { document.title = 'Quadly — Setup'; }, []);

  function go(next) {
    setStepIndex(Math.max(0, Math.min(steps.length - 1, steps.indexOf(next))));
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

  function setGaugeAnswer(mcqIndex, optionIndex) {
    setGauge((g) => { const n = [...g]; n[mcqIndex] = optionIndex; return n; });
  }

  function submit() {
    if (save === 'saving') return;
    setSave('saving');
    let email = null;
    try { email = localStorage.getItem('quadly:email'); } catch { /* ignore */ }
    const score = pathData.mcqs.reduce((n, m, i) => n + (gauge[i] === m.answer ? 1 : 0), 0);
    apiFetch('/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        path: picked,
        goal: answers.goal,
        situation: answers.situation,
        knowledge: answers.knowledge,
        gauge: { score, of: pathData.mcqs.length },
        roleInterest: role,
        uiKit: uiKit === true,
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
  const gaugeIndex = step.startsWith('check-') ? Number(step.split('-')[1]) : -1;
  const mcq = gaugeIndex >= 0 && pathData ? pathData.mcqs[gaugeIndex] : null;
  const gaugeScore = pathData?.mcqs.reduce((n, m, i) => n + (gauge[i] === m.answer ? 1 : 0), 0) ?? 0;
  const selectedRole = pathData?.roles.find((r) => r.id === role) || null;
  const recommendedId = (() => {
    if (!picked || !answers.knowledge || !pathData) return null;
    const key = pathData.knowledge.find((k) => k.label === answers.knowledge)?.key;
    if (!key) return null;
    return pathData.roles.find((r) => r.forKeys.includes(key))?.id || null;
  })();

  return (
    <main className="ob2">
      <p className="ob2__count">
        {step === 'intro' && 'Before we start'}
        {step === 'goal' && 'Question 1 of 4'}
        {step === 'situation' && 'Question 2 of 4'}
        {step === 'knowledge' && 'Question 3 of 4'}
        {step === 'role' && 'Question 4 of 4'}
        {step === 'uikit' && 'Last thing'}
        {step === 'skill-intro' && 'The skill check'}
        {gaugeIndex >= 0 && `Skill check — ${gaugeIndex + 1} of ${pathData?.mcqs.length}`}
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
        {step === 'goal' && pathData && (
          <section className="ob2-step" aria-label="Your goal">
            <h1 className="ob2__q">What’s your goal?</h1>
            <p className="ob2__sub">
              On the {pathData.name} track — pick the one that’s most true.
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label="Your goal">
              {pathData.goals.map((g) => (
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
              {pathData.name} only — be honest. “Nothing yet” is fine; knowing
              a little adds a short skill check at the end.
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label="What you already know">
              {pathData.knowledge.map((k) => (
                <button key={k.key} type="button" role="radio" aria-checked={answers.knowledge === k.label}
                  className={`ob2-row${answers.knowledge === k.label ? ' is-on' : ''}`} onClick={() => setAnswers((a) => ({ ...a, knowledge: k.label }))}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{k.label}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={!answers.knowledge} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- the skill check: announced, then five quick MCQs ---- */}
        {step === 'skill-intro' && (
          <section className="ob2-step" aria-label="The skill check">
            <h1 className="ob2__q">Now we are going to do a small skill check.</h1>
            <p className="ob2__sub">
              Five quick questions on {pathData?.name.toLowerCase()} — no grade,
              no judgement. It tunes where your personalised plan starts, so you
              never sit through what you already know.
            </p>
            <button type="button" className="ob2-cta" onClick={next}>
              Start the check →
            </button>
          </section>
        )}

        {/* ---- the gauge: small MCQs, only when they know something ---- */}
        {mcq && (
          <section className="ob2-step" aria-label={mcq.q}>
            <h1 className="ob2__q">{mcq.q}</h1>
            <p className="ob2__sub">Quick check — this adjusts where your personalised plan starts. No grade, no judgement.</p>
            <div className="ob2-rows" role="radiogroup" aria-label={mcq.q}>
              {mcq.options.map((o, oi) => (
                <button key={o} type="button" role="radio" aria-checked={gauge[gaugeIndex] === oi}
                  className={`ob2-row${gauge[gaugeIndex] === oi ? ' is-on' : ''}`} onClick={() => setGaugeAnswer(gaugeIndex, oi)}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={gauge[gaugeIndex] === undefined} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- Q4: role — choose or type; dopamine on select ---- */}
        {step === 'role' && pathData && (
          <section className="ob2-step" aria-label="Your role">
            <h1 className="ob2__q">Which role appeals to you?</h1>
            <p className="ob2__sub">Pick one — or type your own. Selecting shows you the real picture.</p>
            <div className="ob2-rows" role="radiogroup" aria-label="Roles">
              {pathData.roles.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={role === r.id}
                  className={`ob2-row${role === r.id ? ' is-on' : ''}`} onClick={() => setRole(r.id)}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">
                    {r.name}
                    {recommendedId === r.id && <span className="ob2-row__rec">Recommended for you</span>}
                  </span>
                </button>
              ))}
            </div>

            {role && (
              <div className="ob2-dopamine" role="note">
                <p className="ob2-dopamine__kicker">
                  {selectedRole ? selectedRole.name : typedRole || pathData.name} — the picture
                </p>
                <div className="ob2-dopamine__grid">
                  <div className="ob2-kv">
                    <span className="ob2-kv__k">Salary range</span>
                    <span className="ob2-kv__v">{selectedRole ? selectedRole.salary : pathData.roles[0].salary}</span>
                  </div>
                  <div className="ob2-kv">
                    <span className="ob2-kv__k">Opportunities</span>
                    <span className="ob2-kv__v">{selectedRole ? selectedRole.market : 'Automation and AI ops roles are open across every industry.'}</span>
                  </div>
                  <div className="ob2-kv">
                    <span className="ob2-kv__k">Chances in Japan</span>
                    <span className="ob2-kv__v">{selectedRole ? selectedRole.japan : 'Strong — Japan’s DX push needs exactly this mix.'}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="ob2-typed">
              <label className="ob2-typed__label" htmlFor="ob2-typed">Or type your own role</label>
              <input
                id="ob2-typed"
                className="ob2-input"
                placeholder="e.g. Cloud security engineer"
                maxLength={80}
                value={typedRole}
                onChange={(e) => setTypedRole(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && typedRole.trim()) setRole(typedRole.trim()); }}
              />
            </div>

            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={!role} onClick={next}>Next →</button>
            </div>
          </section>
        )}

        {/* ---- the compulsory UI-kit question ---- */}
        {step === 'uikit' && (
          <section className="ob2-step" aria-label="UI kit">
            <h1 className="ob2__q">Do you want any UI kit?</h1>
            <p className="ob2__sub">
              Compulsory — pick one. Yes packages our design system, dashboard
              and login system as a kit you can reuse.
            </p>
            <div className="ob2-rows" role="radiogroup" aria-label="UI kit">
              {['Yes — include the UI kit', 'No — just the training'].map((o) => (
                <button key={o} type="button" role="radio" aria-checked={uiKit === (o.startsWith('Yes'))}
                  className={`ob2-row${uiKit === o.startsWith('Yes') ? ' is-on' : ''}`}
                  onClick={() => setUiKit(o.startsWith('Yes'))}>
                  <span className="ob2-row__dot" aria-hidden="true" />
                  <span className="ob2-row__text">{o}</span>
                </button>
              ))}
            </div>
            <div className="ob2__nav">
              <button type="button" className="ob2__back" onClick={back}>← Back</button>
              <button type="button" className="ob2__next" disabled={uiKit === null} onClick={next}>Finish →</button>
            </div>
          </section>
        )}

        {/* ---- done ---- */}
        {step === 'done' && (
          <section className="ob2-step" aria-label="All set">
            <h1 className="ob2__q">You’re in.</h1>
            <p className="ob2__sub">
              Everything is saved to your profile on the {pathData?.name} track.
              {knowNothing
                ? ' Your plan starts from zero — that is exactly where it should.'
                : ` Your knowledge check (${gaugeScore}/${pathData?.mcqs.length}) tunes where your personalised plan starts.`}
              {uiKit && (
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
              {save === 'saving' || save === 'idle' ? 'Saving…' : save === 'error' ? 'Retry saving' : 'Open my dashboard'}
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
