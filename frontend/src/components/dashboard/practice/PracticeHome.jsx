import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { apiFetch } from '../../../lib/api.js';
import { Icon } from '../icons.jsx';
import CommitGuide from '../CommitGuide.jsx';
import WorkHome from '../WorkHome.jsx';
import '../workspace.css';
import './practice.css';

// Workspace — your simulated first job, as a one-step-at-a-time first day:
// the screen never scrolls; each step completes, the card animates out and
// the next one slides in — interview (pre-filled from the profile, "be
// honest, no one will judge you") → company repo with real commands →
// VS Code with the AI rules → your ID card → the manager's daily tickets.
// Everything is server-tracked; nothing fakes a step.

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('quadly:token') || ''}`,
});

export const gotoRoute = (path) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
};

const QUESTIONS = [
  { id: 'language', label: 'Your main language', hint: 'Python, Java, C++ — whatever you actually write.' },
  { id: 'skills', label: 'What can you already do?', hint: 'One line is enough — the manager plans around it.' },
  { id: 'built', label: 'Something you have built (or tried to).', hint: 'Or “nothing yet” — no one will judge you.' },
  { id: 'time', label: 'Time you can give this job daily', hint: 'Be honest — no one will judge you.' },
  { id: 'goal', label: 'What do you want from this job?', hint: 'For example: a real project, or interview confidence.' },
];

const RAIL = [
  { id: 'interview', label: 'Interview' },
  { id: 'repo', label: 'Repo' },
  { id: 'vscode', label: 'VS Code' },
  { id: 'card', label: 'ID card' },
  { id: 'firstday', label: 'Day one' },
];

const AI_RULES = [
  { title: 'Give context, not questions', body: 'Paste the file, the error, the command you ran. The AI is only as good as what it can see.' },
  { title: 'Ask for a plan, not an answer', body: '“Plan the fix, don’t write the code” — you stay the engineer; the AI stays the assistant.' },
  { title: 'Nothing ships unchecked', body: 'AI output is a draft until the checks pass. That habit is what companies pay for.' },
];

function CmdBlock({ title, code, copiedId, onCopy }) {
  return (
    <div className="qd-job-cmd">
      <div className="qd-job-cmdhead">
        <span>{title}</span>
        <button type="button" className="qd-job-copy" onClick={() => onCopy(code, title)}>
          {copiedId === title ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <pre>{code}</pre>
    </div>
  );
}

export default function PracticeHome() {
  const [phase, setPhase] = useState('loading');
  const [job, setJob] = useState(null);
  const [home, setHome] = useState(null);
  const [form, setForm] = useState({});
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [firstday, setFirstday] = useState(null); // the manager's morning message + first ticket
  const [firstdayErr, setFirstdayErr] = useState('');
  const [raised, setRaised] = useState(false);
  const [proof, setProof] = useState('');
  const ticketWantsProof = /commit|git log/i.test(firstday?.ticket?.title || '');
  const stageRef = useRef(null);

  const load = useCallback(() => {
    const ctrl = new AbortController();
    Promise.all([
      apiFetch('/workspace/job', { headers: authHeaders(), signal: ctrl.signal }),
      apiFetch('/home', { headers: authHeaders(), signal: ctrl.signal }),
    ])
      .then(([ws, homeDoc]) => {
        if (ctrl.signal.aborted) return;
        setJob(ws.job);
        setHome(homeDoc);
        setForm({ ...(ws.prefill || {}), ...(ws.job?.interview || {}) });
        setPhase('ready');
      })
      .catch((err) => {
        if (ctrl.signal.aborted || err.name === 'AbortError') return;
        if (/401|Not signed in/i.test(err.message)) { window.location.assign('/join'); return; }
        setError(err.message);
        setPhase('error');
      });
    return ctrl;
  }, []);

  useEffect(() => {
    const ctrl = load();
    return () => ctrl.abort();
  }, [load]);

  useEffect(() => { document.title = 'Quadly — Workspace'; }, []);

  const steps = job?.steps || {};
  // v1: the first-day wizard returns later — new hires land directly in
  // the job (the day counter, the manager, the tickets). Anyone with saved
  // first-day progress keeps their step.
  const stepId = (!job || !job.steps)
    ? 'done'
    : !steps.interview ? 'interview'
    : !steps.repo ? 'repo'
    : !steps.vscode ? 'vscode'
    : !steps.card ? 'card'
    : !steps.morning ? 'hero'
    : !steps.firstday ? 'morning'
    : 'done';

  // The morning beat loads its own data: the manager's message and the one
  // small ticket that completes day one.
  useEffect(() => {
    if (stepId !== 'morning' || firstday) return;
    let dead = false;
    apiFetch('/workspace/firstday', { headers: authHeaders() })
      .then((res) => {
        if (dead) return;
        setFirstday(res);
        if (res.raised) {
          setRaised(true);
          // The ticket was already finished elsewhere (e.g. from Home) — bank
          // the wizard's last step so the next visit reads "Day one complete."
          apiFetch('/workspace/job/step', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ id: 'firstday' }),
          }).catch(() => { /* raised is still shown; the step catches up */ });
        }
      })
      .catch((err) => { if (!dead) setFirstdayErr(err.message || 'The message didn’t load.'); });
    return () => { dead = true; };
  }, [stepId, firstday]);

  // The step change animation: the new card slides in, once, gently.
  useEffect(() => {
    if (phase !== 'ready' || !stageRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.fromTo(
      stageRef.current,
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' },
    );
  }, [stepId, phase]);

  const copy = (text, id) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(''), 1600);
    }).catch(() => { /* clipboard blocked — the text is selectable anyway */ });
  };

  // Complete a step: the current card animates out, the server records it,
  // the next one slides in.
  const advance = (path, body) => {
    if (busy || !stageRef.current) return;
    setBusy(true);
    setError('');
    const proceed = () => apiFetch(path, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body || {}) })
      .then(() => { setBusy(false); load(); })
      .catch((err) => {
        setBusy(false);
        setError(err.message || 'Something went wrong — try again.');
      });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      proceed();
      return;
    }
    gsap.to(stageRef.current, {
      autoAlpha: 0, y: -14, duration: 0.25, ease: 'power2.in',
      onComplete: proceed,
    });
  };

  const saveInterview = () => advance('/workspace/job/interview', { answers: form });
  const markStep = (id) => advance('/workspace/job/step', { id });

  // Day one's finish: the ticket is real plan work, so raising it marks the
  // actual mission done (verified result) and completes the wizard's last step.
  const finishFirstTicket = () => {
    if (busy || !firstday?.ticket) return;
    setBusy(true);
    setError('');
    apiFetch(`/dashboard/missions/${encodeURIComponent(firstday.ticket.id)}`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ proof: proof.trim() }),
    })
      .then(() => apiFetch('/workspace/job/step', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ id: 'firstday' }),
      }))
      .then(() => {
        setBusy(false);
        setRaised(true);
      })
      .catch((err) => {
        setBusy(false);
        setError(err.message || 'Could not raise the ticket — try again.');
      });
  };

  // Day one complete: the wizard hands over to the work dashboard — the
  // day counter, the manager, the tickets (this layout stays out of Home).
  if (stepId === 'done') {
    return <WorkHome />;
  }

  if (phase === 'loading') {
    return (
      <div className="qd-pr qd-job-shell">
        <div className="qd-job-center">
          <div className="qd-card skeleton" style={{ height: 300, width: '100%', maxWidth: 640 }} />
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="qd-pr qd-job-shell">
        <div className="qd-job-center">
          <div className="qd-card qd-p__err" role="alert">
            <h2 className="qd-h2">The workspace didn’t load</h2>
            <p className="qm-dim">{error}</p>
            <button type="button" className="qd-btn qd-btn--primary" onClick={() => { setPhase('loading'); load(); }}>Retry</button>
          </div>
        </div>
      </div>
    );
  }

  const today = home?.today?.status === 'ok' ? home.today.data : null;
  const avatarNum = String(today?.avatar || '01').replace(/[^0-9]/g, '') || '01';
  const joined = job?.joinedAt
    ? new Date(job.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '';
  const doneRail = { interview: steps.interview, repo: steps.repo, vscode: steps.vscode, card: steps.card, firstday: steps.firstday };

  const railIndex = { interview: 0, repo: 1, vscode: 2, card: 3, hero: 3, morning: 4, firstday: 4, done: 5 }[stepId];

  return (
    <div className="qd-pr qd-job-shell">

      <header className="qd-job-top">
        <p className="qd-kicker">Your simulated first job</p>
        <h2 className="qd-h2">{{
          hero: 'You just got hired.',
          morning: 'Your first morning.',
          done: 'Your first job.',
        }[stepId] || 'You just got hired.'}</h2>
        <p className="qm-dim">
          Every night, 8 to 9 PM: something breaks at Setu Freight. Find it, fix it with the AI, raise the ticket — that is the job.
        </p>
      </header>

      <div className="qd-job-rail" aria-label={`Step ${Math.min(railIndex + 1, 5)} of 5`}>
        {RAIL.map((r, i) => {
          const done = doneRail[r.id];
          const current = ({ morning: 'firstday' }[stepId] || stepId) === r.id;
          return (
            <span key={r.id} className="qd-job-railitem">
              {i > 0 && <span className="qd-job-railline" aria-hidden="true" />}
              <span className={`qd-job-raildot${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}>
                {done ? '✓' : i + 1}
              </span>
              <span className={`qd-job-raillabel${current ? ' is-current' : ''}`}>{r.label}</span>
            </span>
          );
        })}
      </div>

      {error && <p className="qd-pr-notice is-error" role="alert">{error}</p>}

      <div className="qd-job-center">
        <div className="qd-card qd-job-stage" ref={stageRef} key={stepId}>

          {/* Step 1 — the interview, pre-filled from the profile */}
          {stepId === 'interview' && (
            <section aria-label="A short interview about yourself">
              <h3 className="qd-pr-cardtitle">A short interview about yourself</h3>
              <p className="qd-job-honest">Be honest — no one will judge you. Your answers are already drafted from your profile; fix anything that’s wrong.</p>
              <div className="qd-job-form">
                {QUESTIONS.map((q) => (
                  <label key={q.id} className="qd-job-field">
                    <span className="qd-job-q">{q.label}</span>
                    <input
                      className="qd-job-input"
                      value={form[q.id] || ''}
                      maxLength={300}
                      placeholder={q.hint}
                      onChange={(e) => setForm((f) => ({ ...f, [q.id]: e.target.value }))}
                    />
                  </label>
                ))}
                <button
                  type="button"
                  className="qd-btn qd-btn--primary qd-job-go"
                  disabled={busy || QUESTIONS.some((q) => !(form[q.id] || '').trim())}
                  onClick={saveInterview}
                >
                  Send it to the manager
                </button>
              </div>
            </section>
          )}

          {/* Step 2 — the company repo */}
          {stepId === 'repo' && (
            <section aria-label="Your company repo">
              <h3 className="qd-pr-cardtitle">Your company repo — <span className="qd-job-mono">{job?.repoName}</span></h3>
              <p className="qm-dim">Install Git, clone the repo the company assigned you. The commands are real; run them on your machine.</p>
              <CmdBlock
                title="Install Git"
                copiedId={copied}
                onCopy={copy}
                code={'# macOS\nbrew install git\n\n# Windows (PowerShell)\nwinget install Git.Git\n\n# Ubuntu / Debian\nsudo apt install git'}
              />
              <CmdBlock
                title="Clone the company repo"
                copiedId={copied}
                onCopy={copy}
                code={`git clone ${job?.repo || ''}`}
              />
              <button type="button" className="qd-btn qd-btn--primary qd-job-go" disabled={busy} onClick={() => markStep('repo')}>
                I have cloned it
              </button>
            </section>
          )}

          {/* Step 3 — VS Code + the AI rules */}
          {stepId === 'vscode' && (
            <section aria-label="Install VS Code">
              <h3 className="qd-pr-cardtitle">Install VS Code — and use AI like we teach you</h3>
              <p className="qm-dim">Yes, you may use AI. Here is how to use it properly — better than anyone else will tell you.</p>
              <a className="qd-job-link" href="https://code.visualstudio.com" target="_blank" rel="noreferrer">
                Download VS Code (free) <Icon name="external" size={12} />
              </a>
              <ul className="qd-job-rules">
                {AI_RULES.map((r, i) => (
                  <li key={r.title}>
                    <span className="qd-job-rulenum">{i + 1}</span>
                    <span>
                      <b>{r.title}</b>
                      <span className="qm-dim">{r.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <button type="button" className="qd-btn qd-btn--primary qd-job-go" disabled={busy} onClick={() => markStep('vscode')}>
                I have installed VS Code
              </button>
            </section>
          )}

          {/* Step 4 — the ID card */}
          {stepId === 'card' && (
            <section aria-label="Your ID card" className="qd-job-cardstep">
              <h3 className="qd-pr-cardtitle">Congratulations — your ID card is ready.</h3>
              <p className="qm-dim">
                The company printed it the moment you finished the first three steps. It is yours now.
              </p>
              <button type="button" className="qd-btn qd-btn--primary qd-job-go" disabled={busy} onClick={() => markStep('card')}>
                Take my ID card
              </button>
            </section>
          )}

          {/* Step 5a — the ID card, front and center; Continue hands the
              stage to the manager's first message. */}
          {stepId === 'hero' && (
            <section aria-label="Your ID card" className="qd-job-cardstep">
              <h3 className="qd-pr-cardtitle">Congratulations — this is you at {job?.company}.</h3>
              <p className="qm-dim">Show it to your manager on the way in.</p>
              <div className="qd-job-idcard qd-job-idcard--hero" role="img" aria-label={`Your ID card: ${today?.name || 'you'}, ${job?.role} at ${job?.company}`}>
                <div className="qd-job-idleft">
                  <img src={`/avatars/${avatarNum.padStart(2, '0')}.webp`} alt="" />
                </div>
                <div className="qd-job-idbody">
                  <p className="qd-job-idcompany">{job?.company}</p>
                  <p className="qd-job-idname">{today?.name || 'You'}</p>
                  <p className="qd-job-idrole">{job?.role}</p>
                  <p className="qd-job-idmeta">{job?.empId} · joined {joined}</p>
                </div>
              </div>
              <button
                type="button"
                className="qd-btn qd-btn--primary qd-job-continue"
                disabled={busy}
                onClick={() => markStep('morning')}
              >
                Continue
              </button>
            </section>
          )}

          {/* Step 5b — the first morning: the manager's message (written by
              the AI when the API key is live) hands over exactly one ticket —
              the student's real day-one plan work. Finishing it raises the
              ticket and banks the first verified day. */}
          {stepId === 'morning' && (
            <section aria-label="Your first morning" className="qd-job-cardstep">
              {!firstday ? (
                <p className="qm-dim">{firstdayErr || 'Your manager is typing…'}</p>
              ) : (
                <>
                  <div className="qd-job-morning">
                    <p className="qd-job-morning__from">
                      {firstday.manager.name} · {firstday.manager.title}
                      {firstday.ai ? <span className="qd-job-morning__ai">AI</span> : null}
                    </p>
                    <p className="qd-job-morning__msg">{firstday.message}</p>
                  </div>
                  <div className={`qd-job-ticket${raised ? ' is-raised' : ''}`}>
                    <div className="qd-job-ticket__top">
                      <span className="qd-job-ticket__tag">{firstday.ticket.category}</span>
                      <span className="qd-job-ticket__mins">{firstday.ticket.minutes || 15} min</span>
                    </div>
                    <p className="qd-job-ticket__title">{firstday.ticket.title}</p>
                    <p className="qd-job-ticket__detail">{firstday.ticket.detail}</p>
                    {raised ? (
                      <p className="qd-job-ticket__raised">Raised ✓ — the streak is kept by finished work.</p>
                    ) : /commit/i.test(firstday.ticket.title || '') ? (
                      <CommitGuide />
                    ) : null}
                  </div>
                  {!raised ? (
                    <>
                      {ticketWantsProof && (
                        <input
                          className="qd-job-proof"
                          placeholder="Paste the hash from git log -1"
                          value={proof}
                          maxLength={40}
                          onChange={(e) => setProof(e.target.value)}
                        />
                      )}
                      <button
                        type="button"
                        className="qd-btn qd-btn--primary qd-job-go"
                        disabled={busy || (ticketWantsProof && !/^[a-f0-9]{7,40}$/i.test(proof.trim()))}
                        onClick={finishFirstTicket}
                      >
                        {busy ? 'Raising…' : ticketWantsProof ? 'Raise with proof' : 'Finish and raise the ticket'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="qd-btn qd-btn--primary qd-job-continue"
                      onClick={() => gotoRoute('/app')}
                    >
                      Open my Home
                    </button>
                  )}
                </>
              )}
            </section>
          )}


        </div>
      </div>
    </div>
  );
}
