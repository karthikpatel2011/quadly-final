import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../lib/api.js';
import { playPing } from '../../lib/sfx.js';
import Logo from '../Logo.jsx';
import './onboarding.css';
import {
  ClaudeMark, GeminiMark, GitHubMark, ThmMark,
  ShieldIcon, CompassIcon, BugIcon, WrenchIcon, TerminalIcon,
  BriefcaseIcon, BadgeIcon, BookIcon, BuildingIcon, CalendarIcon, ClockIcon, MailIcon,
} from './Icons.jsx';

/* The post-login onboarding: five questions, one screen each, in the
   reference's two-panel frame — the question + icon cards on the left, a
   live preview of the plan they're building on the right. The curved
   "carbon threads" sweep across the top of the question panel. Answers
   save per step (draft, fails soft) and the plan is generated on finish. */

// Role → the platform track + the plan's target role (the generator reads
// target.role when it writes task titles).
const ROLES = [
  { id: 'Software', label: 'Software', mark: 'github', track: 'Software Engineering', planRole: 'Software engineer',
    line: 'Ship code people can run — repos, reviews, real bugs.' },
  { id: 'AI', label: 'AI', mark: 'gemini', track: 'AI & ML', planRole: 'AI/ML engineer',
    line: 'Build automations and models — and verify everything they output.' },
  { id: 'Cybersecurity', label: 'Cybersecurity', mark: 'thm', track: 'Cyber Security', planRole: 'Security engineer',
    line: 'Defend real systems — alerts, labs, and the instinct to check twice.' },
  { id: 'Not sure', label: 'Not sure', mark: 'compass', track: 'Not sure', planRole: null,
    line: 'Sample both crafts for two weeks — the plan decides with you.' },
];

const EXPERIENCE = [
  { id: 'never', label: 'Never fixed a bug', mark: 'bug', selfRating: 'Just starting',
    line: 'Starting from zero — day one assumes nothing.' },
  { id: 'few', label: 'Fixed a bug (or just a few)', mark: 'wrench', selfRating: 'Know the basics',
    line: 'You have touched real code — we build from there.' },
  { id: 'comfortable', label: 'Comfortable debugging', mark: 'terminal', selfRating: 'Can build small things',
    line: 'You can read a stack trace — the missions go deeper, faster.' },
  { id: 'withai', label: 'Fixed a bug with AI', mark: 'claude', selfRating: 'Can build small things',
    line: 'You already work with AI — here you learn to verify it, not just trust it.' },
];

const GOALS = [
  { id: 'First job', label: 'First job', mark: 'briefcase', line: 'Everything counts down to an offer you can accept.' },
  { id: 'Internship', label: 'Internship', mark: 'badge', line: 'A shorter arc, tuned to internship hiring windows.' },
  { id: 'Just learning', label: 'Just learning', mark: 'book', line: 'No hiring pressure — the craft is the point.' },
];

const GRAD_YEARS = [2026, 2027, 2028, 2029, 2030, 2031, 2032];
const REMINDER_TIMES = ['7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM', '11:00 PM'];

const STEPS = ['role', 'college', 'experience', 'goal', 'reminder'];

function markFor(id, size) {
  switch (id) {
    case 'github': return <GitHubMark size={size} />;
    case 'gemini': return <GeminiMark size={size} />;
    case 'thm': return <ThmMark size={size} />;
    case 'claude': return <ClaudeMark size={size} />;
    case 'bug': return <BugIcon size={size} />;
    case 'wrench': return <WrenchIcon size={size} />;
    case 'terminal': return <TerminalIcon size={size} />;
    case 'briefcase': return <BriefcaseIcon size={size} />;
    case 'badge': return <BadgeIcon size={size} />;
    case 'book': return <BookIcon size={size} />;
    case 'compass': return <CompassIcon size={size} />;
    default: return <ShieldIcon size={size} />;
  }
}

// The missions in the preview panel bend toward the chosen craft — the
// student watches their plan take shape while they answer.
function previewMissions(roleId) {
  switch (roleId) {
    case 'Software': return [
      'Fix one open issue in a real repo',
      'Write one test that fails before the fix',
      'Ship a proof: the PR link',
    ];
    case 'AI': return [
      'Wire one automation end to end',
      'Prompt it — then verify one output',
      'Ship a proof: repo + README',
    ];
    case 'Cybersecurity': return [
      'Recon a target and log 5 open ports',
      'Read one SOC alert and write the verdict',
      'Ship a proof: screenshot + note',
    ];
    default: return [
      'Learn one networking fundamental',
      'Automate one boring task with AI',
      'Ship a proof: screenshot + note',
    ];
  }
}

export default function OnboardingFlow() {
  const [stepIndex, setStepIndex] = useState(0);
  const [roleChoice, setRoleChoice] = useState(null); // 'Software' | 'AI' | 'Cybersecurity' | 'Not sure'
  const [college, setCollege] = useState('');
  const [gradYear, setGradYear] = useState(null);
  const [expChoice, setExpChoice] = useState(null); // 'never' | 'few' | 'comfortable' | 'withai'
  const [goal, setGoal] = useState(null); // 'First job' | 'Internship' | 'Just learning'
  const [reminderTime, setReminderTime] = useState(null);
  const [reminderOn, setReminderOn] = useState(true);
  const [email, setEmail] = useState('');
  const [save, setSave] = useState('idle'); // idle | saving | saved | error
  const [saveMsg, setSaveMsg] = useState('');
  const stageRef = useRef(null);

  const step = STEPS[stepIndex];
  const role = ROLES.find((r) => r.id === roleChoice) || null;
  const exp = EXPERIENCE.find((x) => x.id === expChoice) || null;

  useEffect(() => { document.title = 'Quadly — Setup'; }, []);

  // Resume: the account email + anything already saved as a draft. A student
  // who bookmarked mid-flow lands on their first UNANSWERED step.
  useEffect(() => {
    try { setEmail(localStorage.getItem('quadly:email') || ''); } catch { /* ignore */ }
    apiFetch('/onboarding/draft')
      .then((res) => {
        const p = res.profile || {};
        if (p.roleChoice) setRoleChoice(p.roleChoice);
        if (p.college) setCollege(p.college);
        if (p.gradYear) setGradYear(Number(p.gradYear));
        if (p.expChoice) setExpChoice(p.expChoice);
        if (p.goal) setGoal(p.goal);
        if (p.reminderTime) { setReminderTime(p.reminderTime); setReminderOn(p.reminderOn !== false); }
        else if (p.reminderOn === false) setReminderOn(false);
        if (!res.onboarded) {
          const idx = !p.roleChoice ? 0
            : !(p.college && p.gradYear) ? 1
              : !p.expChoice ? 2
                : !p.goal ? 3
                  : 4;
          setStepIndex(idx);
        }
      })
      .catch(() => { /* no token / no draft — a blank flow is fine */ });
  }, []);

  // Motion: each step settles in. Reduced motion gets none of it.
  useEffect(() => {
    if (!stageRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const els = stageRef.current.querySelectorAll('.ob3-step > *');
    const tween = gsap.fromTo(els, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.05, clearProps: 'all' });
    return () => tween.kill();
  }, [stepIndex]);

  // The step's answer, for gating Next.
  const answered = useMemo(() => {
    switch (step) {
      case 'role': return Boolean(roleChoice);
      case 'college': return college.trim().length > 1 && Boolean(gradYear);
      case 'experience': return Boolean(expChoice);
      case 'goal': return Boolean(goal);
      case 'reminder': return !reminderOn || Boolean(reminderTime);
      default: return false;
    }
  }, [step, roleChoice, college, gradYear, expChoice, goal, reminderOn, reminderTime]);

  // Per-step draft save — fails soft (the local state is the source of truth
  // until the final POST, so a revoked token loses nothing).
  function saveDraft() {
    const patch = {};
    if (roleChoice) { patch.roleChoice = roleChoice; patch.track = role?.track; patch.role = role?.planRole || null; }
    if (college.trim()) patch.college = college.trim();
    if (gradYear) patch.gradYear = gradYear;
    if (expChoice) { patch.expChoice = expChoice; patch.selfRating = exp?.selfRating; }
    if (goal) patch.goal = goal;
    if (reminderOn && reminderTime) { patch.reminderTime = reminderTime; patch.reminderOn = true; }
    if (!reminderOn) patch.reminderOn = false;
    apiFetch('/onboarding/draft', { method: 'POST', body: JSON.stringify(patch) }).catch(() => { /* soft */ });
  }

  function next() {
    if (!answered || save === 'saving') return;
    if (step === 'reminder') { submit(); return; }
    saveDraft();
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  }

  function back() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function submit() {
    if (save === 'saving' || save === 'saved') return;
    setSave('saving');
    apiFetch('/onboarding', {
      method: 'POST',
      body: JSON.stringify({
        email: email || undefined,
        track: role?.track || 'Not sure',
        role: role?.planRole || null,
        roleChoice,
        college: college.trim() || null,
        gradYear: gradYear || null,
        experience: exp?.label || null,
        expChoice,
        selfRating: exp?.selfRating || null,
        goal,
        reminderTime: reminderOn ? reminderTime : null,
        reminderOn,
        planDays: 90,
      }),
    })
      .then(() => {
        setSave('saved');
        playPing();
        setTimeout(() => window.location.assign('/app'), 800);
      })
      .catch((err) => {
        setSave('error');
        setSaveMsg(err.message || 'Couldn’t save — is the backend running?');
      });
  }

  const missions = previewMissions(roleChoice);
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <main className="ob3">
      <div className="ob3-frame">
        {/* ================= left: the question panel ================= */}
        <section className="ob3-left">
          <span className="ob3-threads" aria-hidden="true">
            <svg viewBox="0 0 640 220" preserveAspectRatio="none">
              <defs>
                <linearGradient id="ob3-thread" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#7c79f2" stopOpacity="0.85" />
                  <stop offset="0.55" stopColor="#7c79f2" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#7c79f2" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="ob3-thread2" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M-20 18 C 180 40, 380 8, 660 52" stroke="url(#ob3-thread)" strokeWidth="1.6" fill="none" />
              <path d="M-20 44 C 190 70, 370 34, 660 86" stroke="url(#ob3-thread)" strokeWidth="1.2" fill="none" opacity="0.7" />
              <path d="M-20 72 C 200 100, 360 64, 660 122" stroke="url(#ob3-thread)" strokeWidth="1" fill="none" opacity="0.45" />
              <path d="M-20 30 C 200 18, 400 46, 660 20" stroke="url(#ob3-thread2)" strokeWidth="1" fill="none" />
              <path d="M-20 58 C 210 44, 390 76, 660 60" stroke="url(#ob3-thread2)" strokeWidth="0.8" fill="none" opacity="0.7" />
              <path d="M-20 86 C 220 78, 380 104, 660 96" stroke="url(#ob3-thread2)" strokeWidth="0.6" fill="none" opacity="0.45" />
            </svg>
          </span>

          <header className="ob3-top">
            <a className="ob3-brand" href="/app" aria-label="Quadly"><Logo /></a>
            <a className="ob3-help" href="/contact">Need help?</a>
          </header>

          <nav className="ob3-prog" aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}>
            {STEPS.map((s, i) => (
              <span key={s} className={`ob3-prog__seg${i === stepIndex ? ' is-now' : ''}${i < stepIndex ? ' is-done' : ''}`} />
            ))}
          </nav>

          <div className="ob3-stage" key={step} ref={stageRef}>
            <div className="ob3-step">
              <p className="ob3-count">Question {stepIndex + 1} of {STEPS.length}</p>

              {/* ---- 1 · target role ---- */}
              {step === 'role' && (
                <>
                  <h1 className="ob3-q">What’s your target role?</h1>
                  <p className="ob3-sub">This bends every mission toward the job you actually want.</p>
                  <div className="ob3-cards ob3-cards--2" role="radiogroup" aria-label="Target role">
                    {ROLES.map((r) => (
                      <button key={r.id} type="button" role="radio" aria-checked={roleChoice === r.id}
                        className={`ob3-card${roleChoice === r.id ? ' is-on' : ''}`} onClick={() => setRoleChoice(r.id)}>
                        <span className="ob3-card__top">
                          <span className="ob3-card__icon">{markFor(r.mark, 22)}</span>
                          <span className="ob3-card__radio" aria-hidden="true" />
                        </span>
                        <span className="ob3-card__label">{r.label}</span>
                      </button>
                    ))}
                  </div>
                  {role && <p className="ob3-echo">{role.line}</p>}
                </>
              )}

              {/* ---- 2 · college + graduation year ---- */}
              {step === 'college' && (
                <>
                  <h1 className="ob3-q">Where are you studying?</h1>
                  <p className="ob3-sub">Typed once — it rides on your profile, nothing else uses it.</p>
                  <div className="ob3-fields">
                    <label className="ob3-field">
                      <span className="ob3-field__icon"><BuildingIcon size={18} /></span>
                      <span className="ob3-field__label">College</span>
                      <input
                        type="text"
                        placeholder="e.g. RV College of Engineering"
                        autoComplete="organization"
                        maxLength={120}
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                      />
                    </label>
                    <label className="ob3-field">
                      <span className="ob3-field__icon"><CalendarIcon size={18} /></span>
                      <span className="ob3-field__label">Graduation year</span>
                      <select value={gradYear ?? ''} onChange={(e) => setGradYear(Number(e.target.value) || null)}>
                        <option value="" disabled>Pick the year</option>
                        {GRAD_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </label>
                  </div>
                </>
              )}

              {/* ---- 3 · experience ---- */}
              {step === 'experience' && (
                <>
                  <h1 className="ob3-q">How much have you debugged so far?</h1>
                  <p className="ob3-sub">Honest answer — day one is built around exactly this.</p>
                  <div className="ob3-cards ob3-cards--2" role="radiogroup" aria-label="Experience">
                    {EXPERIENCE.map((x) => (
                      <button key={x.id} type="button" role="radio" aria-checked={expChoice === x.id}
                        className={`ob3-card${expChoice === x.id ? ' is-on' : ''}`} onClick={() => setExpChoice(x.id)}>
                        <span className="ob3-card__top">
                          <span className="ob3-card__icon">{markFor(x.mark, 22)}</span>
                          <span className="ob3-card__radio" aria-hidden="true" />
                        </span>
                        <span className="ob3-card__label">{x.label}</span>
                      </button>
                    ))}
                  </div>
                  {exp && <p className="ob3-echo">{exp.line}</p>}
                </>
              )}

              {/* ---- 4 · goal ---- */}
              {step === 'goal' && (
                <>
                  <h1 className="ob3-q">What are you aiming at?</h1>
                  <p className="ob3-sub">One pick — the plan counts down to it.</p>
                  <div className="ob3-cards ob3-cards--3" role="radiogroup" aria-label="Goal">
                    {GOALS.map((g) => (
                      <button key={g.id} type="button" role="radio" aria-checked={goal === g.id}
                        className={`ob3-card${goal === g.id ? ' is-on' : ''}`} onClick={() => setGoal(g.id)}>
                        <span className="ob3-card__top">
                          <span className="ob3-card__icon">{markFor(g.mark, 22)}</span>
                          <span className="ob3-card__radio" aria-hidden="true" />
                        </span>
                        <span className="ob3-card__label">{g.label}</span>
                      </button>
                    ))}
                  </div>
                  {goal && <p className="ob3-echo">{GOALS.find((g) => g.id === goal)?.line}</p>}
                </>
              )}

              {/* ---- 5 · nightly reminder ---- */}
              {step === 'reminder' && (
                <>
                  <h1 className="ob3-q">Nightly reminder — what time works?</h1>
                  <p className="ob3-sub">
                    Confirm a time and we’ll email you a two-minute nightly check-in
                    {email ? <> to <b>{email}</b></> : null}.
                  </p>
                  <div className="ob3-times" role="radiogroup" aria-label="Reminder time">
                    {REMINDER_TIMES.map((t) => (
                      <button key={t} type="button" role="radio" aria-checked={reminderOn && reminderTime === t}
                        className={`ob3-time${reminderOn && reminderTime === t ? ' is-on' : ''}`}
                        onClick={() => { setReminderOn(true); setReminderTime(t); }}>
                        <span className="ob3-time__clock" aria-hidden="true"><ClockIcon size={15} /></span>
                        {t}
                      </button>
                    ))}
                  </div>
                  <p className="ob3-quietline">
                    <span className="ob3-quietline__icon" aria-hidden="true"><MailIcon size={15} /></span>
                    {reminderOn ? (
                      <>
                        One email a night, nothing else.{' '}
                        <button type="button" className="ob3-linkbtn" onClick={() => setReminderOn(false)}>
                          Don’t email me
                        </button>
                      </>
                    ) : (
                      <>
                        Nightly email is off.{' '}
                        <button type="button" className="ob3-linkbtn" onClick={() => setReminderOn(true)}>
                          Actually, email me
                        </button>
                      </>
                    )}
                  </p>
                  {!reminderOn && (
                    <p className="ob3-echo">No email — the dashboard still waits for you every night.</p>
                  )}
                </>
              )}

              <div className="ob3-nav">
                {stepIndex > 0 && (
                  <button type="button" className="ob3-back" onClick={back}>Back</button>
                )}
                <button type="button" className={`ob3-next${answered ? '' : ' is-idle'}`} disabled={!answered || save === 'saving'} onClick={next}>
                  {isLast
                    ? (save === 'saving' ? <span className="ob3-dots" aria-label="Saving"><i /><i /><i /></span> : save === 'error' ? 'Retry' : 'Finish →')
                    : 'Next'}
                </button>
              </div>
              {save === 'error' && <p className="ob3-err" role="alert">{saveMsg}</p>}
            </div>
          </div>
        </section>

        {/* ================= right: the live preview ================= */}
        <aside className="ob3-right" aria-hidden="true">
          <span className="ob3-stars" />
          <div className="ob3-preview">
            <p className="ob3-preview__tag">Live preview — your plan</p>
            <h2 className="ob3-preview__title">
              {role ? `${role.label === 'Not sure' ? 'Your plan' : `Your ${role.label}`} · 90 days` : 'Your 90-day plan'}
            </h2>

            <div className="ob3-meter">
              <div className="ob3-meter__head"><span>Day 1</span><span>of 90</span></div>
              <div className="ob3-meter__bar"><span className="ob3-meter__fill" /></div>
            </div>

            <div className="ob3-missions">
              {missions.map((m, i) => (
                <div key={m} className={`ob3-mission${i === 0 ? ' is-done' : ''}`}>
                  <span className="ob3-mission__check" aria-hidden="true">{i === 0 ? '✓' : ''}</span>
                  <span className="ob3-mission__text">{m}</span>
                </div>
              ))}
            </div>

            <div className="ob3-facts">
              {role && roleChoice !== 'Not sure' && (
                <span className="ob3-fact"><b>Track</b>{role.track}</span>
              )}
              {exp && <span className="ob3-fact"><b>Level</b>{exp.label}</span>}
              {goal && <span className="ob3-fact"><b>Aim</b>{goal}</span>}
              {college.trim() && (
                <span className="ob3-fact"><b>College</b>{college.trim()}{gradYear ? ` · ${gradYear}` : ''}</span>
              )}
              {reminderOn && reminderTime && (
                <span className="ob3-fact"><b>Nightly email</b>{reminderTime}</span>
              )}
              {!reminderOn && <span className="ob3-fact"><b>Nightly email</b>off</span>}
            </div>

            <p className="ob3-proofline">#ProofOverResume — every mission ships an artifact.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
