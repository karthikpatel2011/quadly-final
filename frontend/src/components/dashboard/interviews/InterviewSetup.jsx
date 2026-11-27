import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../../lib/api.js';
import { Icon } from '../icons.jsx';
import '../workspace.css';
import '../dashboard.css';
import './interviews.css';

/* Interview setup — the flow, in order: Starting interview → Selection →
   Company → Documents → Final check. Two real rounds exist (Technical and
   HR — system design is gone); the room runs them as a visible process.
   Company documents and the resume are parsed by the backend and previewed
   here — nothing is fabricated. */

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('quadly:token') || ''}`,
});

const gotoRoute = (path) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
};

const POPULAR = ['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Accenture', 'Zoho', 'Freshworks'];
const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Software Engineer', 'Data Analyst', 'DevOps Engineer'];
const ROUNDS = [
  { id: 'Technical', label: 'Technical round', sub: 'Fundamentals, your projects, debugging — clear, no system design.' },
  { id: 'HR', label: 'HR round', sub: 'Behavioral STAR, strengths, salary — the real conversation.' },
];
const LEVELS = ['Fresher', 'Intern', 'Junior', 'Mid-level', 'Senior'];
const LANGS = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
  { id: 'te', label: 'తెలుగు (Telugu)' },
  { id: 'hi-en', label: 'Hindi + English mixed' },
  { id: 'te-en', label: 'Telugu + English mixed' },
  { id: 'auto', label: 'Let the interviewer ask me' },
];
const PERSONAS = [
  { id: 'friendly', label: 'Friendly HR Recruiter — Priya' },
  { id: 'manager', label: 'Professional Hiring Manager — Alex' },
  { id: 'strict', label: 'Strict Technical Interviewer — Rao' },
  { id: 'senior', label: 'Senior Software Engineer — Meera' },
  { id: 'analytical', label: 'Analytical Interviewer — Vikram' },
];

const STEP_LABELS = ['Starting interview', 'Selection', 'Company', 'Documents', 'Final check'];

async function fileToText(file) {
  const dataB64 = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  const kind = file.name.toLowerCase().endsWith('.pdf') ? 'pdf'
    : file.name.toLowerCase().endsWith('.docx') ? 'docx' : 'txt';
  return apiFetch('/interviews/extract', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ name: file.name, kind, dataB64 }),
  });
}

export default function InterviewSetup() {
  const [step, setStep] = useState(0);
  const [rounds, setRounds] = useState(['Technical', 'HR']);
  const [level, setLevel] = useState('Fresher');
  const [persona, setPersona] = useState('manager');
  const [company, setCompany] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [role, setRole] = useState('');
  const [docs, setDocs] = useState([]); // {name, text, chars}
  const [resume, setResume] = useState(null);
  const [docBusy, setDocBusy] = useState('');
  const [resumeBusy, setResumeBusy] = useState(false);
  const [language, setLanguage] = useState('en');
  const [notice, setNotice] = useState('');
  const [creating, setCreating] = useState(false);

  // Presets from the studio dashboard land with the round pre-selected.
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get('preset');
    if (preset === 'technical') { setRounds(['Technical']); setPersona('strict'); }
    if (preset === 'hr') { setRounds(['HR']); setPersona('friendly'); }
  }, []);

  // Device check on the starting screen (optional, one click).
  const [devices, setDevices] = useState({ cam: 'idle', mic: 'idle' });
  const [micLevel, setMicLevel] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch?.(() => {});
  }, []);

  const runDeviceCheck = async () => {
    if (devices.cam !== 'idle') return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      setDevices({ cam: 'granted', mic: 'granted' });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(buf);
        const avg = buf.reduce((n, v) => n + v, 0) / buf.length;
        setMicLevel(Math.min(100, Math.round((avg / 140) * 100)));
        requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setDevices({ cam: 'denied', mic: 'denied' });
    }
  };

  const uploadDocs = async (fileList) => {
    for (const file of Array.from(fileList).slice(0, 5)) {
      setDocBusy(file.name);
      try {
        const res = await fileToText(file);
        setDocs((d) => [...d.filter((x) => x.name !== res.name), { name: res.name, text: res.text, chars: res.chars }]);
      } catch (err) {
        setNotice(`${file.name}: ${err.message}`);
      } finally { setDocBusy(''); }
    }
  };

  const uploadResume = async (file) => {
    setResumeBusy(true);
    try {
      const res = await fileToText(file);
      setResume({ name: file.name, text: res.text, chars: res.chars });
      setNotice('');
    } catch (err) {
      setNotice(err.message);
    } finally { setResumeBusy(false); }
  };

  const canNext = [true, rounds.length > 0, company.trim().length >= 2 && role.trim().length >= 2, true, true][step];

  const createAndJoin = async () => {
    setCreating(true);
    try {
      const res = await apiFetch('/interviews/session', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          company: company.trim(), role: role.trim(), interviewTypes: rounds, level,
          language, persona,
          resumeText: resume?.text ?? '',
          companyDocs: docs.map((d) => ({ name: d.name, text: d.text })),
        }),
      });
      gotoRoute(`/app/interviews/mock?session=${res.id}&fresh=1`);
    } catch (err) {
      setNotice(err.message);
      setCreating(false);
    }
  };

  const filteredPopular = POPULAR.filter((c) => c.toLowerCase().includes(companySearch.toLowerCase()));

  return (
    <div className="qd-ivrhome">
      <div className="qd-ivr">
        <header className="qd-iv-boardhead">
          <div>
            <p className="qd-kicker">Set up your interview</p>
            <h2 className="qd-h2">{STEP_LABELS[step]}</h2>
          </div>
          <div className="qd-setup-steps" aria-label={`Step ${step + 1} of ${STEP_LABELS.length}`}>
            {STEP_LABELS.map((label, i) => (
              <span key={label} className={`qd-setup-step${i === step ? ' is-current' : ''}${i < step ? ' is-done' : ''}`} title={label}>{i + 1}</span>
            ))}
          </div>
        </header>

        {notice && <p className="qd-error" role="alert">{notice}</p>}

        {/* 1 — Starting interview */}
        {step === 0 && (
          <section className="qd-iv-room">
            <p className="qd-iv-question">Starting interview</p>
            <p className="qd-muted">A full mock, run like the real thing. The process is visible the whole way:</p>
            <ul className="qd-flowsteps">
              {[['Selection', 'Who you are and why this company'], ['Technical round', 'Clear fundamentals, your projects, debugging'], ['HR round', 'Behavioral STAR and the real conversation']].map(([label, sub], i) => (
                <li key={label}>
                  <span className="qd-flowsteps-num">{i + 2}</span>
                  <span><b>{label}</b><span>{sub}</span></span>
                </li>
              ))}
            </ul>
            <p className="qd-muted">Voice out loud — the interviewer speaks and listens. Typed answers always work too. Nothing is recorded or stored.</p>

            {devices.cam === 'idle' && <button type="button" className="qd-btn qd-btn--ghost" onClick={runDeviceCheck}>Test camera & microphone</button>}
            {devices.cam !== 'idle' && (
              <div className="qd-checks">
                <div className="qd-checkrow">
                  <video ref={videoRef} className="qd-campreview" muted playsInline aria-label="Camera preview" />
                  <div>
                    <p className={`qd-checkline${devices.cam === 'granted' ? ' is-ok' : devices.cam === 'denied' ? ' is-no' : ''}`}>
                      Camera: {devices.cam === 'granted' ? 'working' : 'blocked — the interview still runs, you appear as a circle'}
                    </p>
                    <p className={`qd-checkline${devices.mic === 'granted' ? ' is-ok' : ''}`}>
                      Microphone: {devices.mic === 'granted' ? `working — level ${micLevel}%` : 'blocked — typed answers still work'}
                    </p>
                    <div className="qd-bar" role="img" aria-label={`Microphone level ${micLevel}%`}><i style={{ width: `${micLevel}%` }} /></div>
                  </div>
                </div>
              </div>
            )}

            <div className="qd-act__actions">
              <button type="button" className="qd-btn qd-btn--primary" onClick={() => setStep(1)}>Begin</button>
            </div>
          </section>
        )}

        {/* 2 — Selection */}
        {step === 1 && (
          <section className="qd-iv-room">
            <p className="qd-iv-question">Select your rounds</p>
            <p className="qd-muted">Both rounds run by default — turn one off if you want a focused practice.</p>
            <div className="qd-roundcards">
              {ROUNDS.map((r) => {
                const on = rounds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={`qd-roundcard${on ? ' is-on' : ''}`}
                    onClick={() => setRounds((arr) => (arr.includes(r.id) ? arr.filter((x) => x !== r.id) : [...arr, r.id]))}
                    aria-pressed={on}
                  >
                    <span className="qd-roundcard-check">{on && <Icon name="check" size={13} strokeWidth={2.4} />}</span>
                    <b>{r.label}</b>
                    <span>{r.sub}</span>
                  </button>
                );
              })}
            </div>

            <p className="qd-muted" style={{ margin: '14px 0 8px' }}>Experience level</p>
            <div className="qd-iv-chips">
              {LEVELS.map((l) => <button key={l} type="button" className={`qd-iv-chip${level === l ? ' is-on' : ''}`} onClick={() => setLevel(l)}>{l}</button>)}
            </div>
            <p className="qd-muted" style={{ margin: '14px 0 8px' }}>Interviewer</p>
            <div className="qd-iv-chips">
              {PERSONAS.map((p) => <button key={p.id} type="button" className={`qd-iv-chip${persona === p.id ? ' is-on' : ''}`} onClick={() => setPersona(p.id)}>{p.label}</button>)}
            </div>

            <div className="qd-act__actions">
              <button type="button" className="qd-btn qd-btn--ghost" onClick={() => setStep(0)}>‹ Back</button>
              <button type="button" className="qd-btn qd-btn--primary" disabled={!canNext} onClick={() => setStep(2)}>Continue</button>
            </div>
          </section>
        )}

        {/* 3 — Company */}
        {step === 2 && (
          <section className="qd-iv-room">
            <p className="qd-iv-question">Which company, and which position?</p>
            <input className="qd-iv-input" placeholder="Search or type a company name" value={companySearch} onChange={(e) => { setCompanySearch(e.target.value); setCompany(e.target.value.trim()); }} autoFocus />
            <div className="qd-iv-chips">
              {filteredPopular.map((c) => (
                <button key={c} type="button" className={`qd-iv-chip${company === c ? ' is-on' : ''}`} onClick={() => { setCompany(c); setCompanySearch(''); }}>
                  {c}
                </button>
              ))}
              {companySearch.trim().length >= 2 && (
                <button type="button" className={`qd-iv-chip${company === companySearch.trim() ? ' is-on' : ''}`} onClick={() => setCompany(companySearch.trim())}>
                  Custom: “{companySearch.trim()}”
                </button>
              )}
            </div>
            <input className="qd-iv-input" placeholder="Position — e.g. Backend Developer" value={role} onChange={(e) => setRole(e.target.value)} maxLength={60} />
            <div className="qd-act__actions">
              <button type="button" className="qd-btn qd-btn--ghost" onClick={() => setStep(1)}>‹ Back</button>
              <button type="button" className="qd-btn qd-btn--primary" disabled={!canNext} onClick={() => setStep(3)}>Continue</button>
            </div>
          </section>
        )}

        {/* 4 — Documents */}
        {step === 3 && (
          <section className="qd-room">
            <p className="qd-iv-question">Upload company documents <span className="qd-iv-optional">— optional but powerful</span></p>
            <p className="qd-muted">Job descriptions, drive emails, prep notes — the interviewer quotes only what these actually say. PDF, DOCX or TXT, up to five files.</p>
            <label className="qd-uploader">
              <input type="file" multiple accept=".pdf,.docx,.txt,.md" hidden onChange={(e) => uploadDocs(e.target.files)} />
              <b>{docBusy ? `Reading ${docBusy}…` : 'Company documents — drag here or click'}</b>
              <span>PDF · DOCX · TXT — parsed text is previewed, never guessed</span>
            </label>
            {docs.map((d) => (
              <div key={d.name} className="qd-iv-docrow">
                <b>{d.name}</b>
                <span>{d.chars.toLocaleString('en-IN')} characters extracted</span>
                <textarea className="qd-sql" rows={2} value={d.text.slice(0, 300)} readOnly aria-label={`Extracted preview of ${d.name}`} />
                <button type="button" className="qd-linkish" onClick={() => setDocs((arr) => arr.filter((x) => x.name !== d.name))}>Remove</button>
              </div>
            ))}

            <p className="qd-iv-question" style={{ marginTop: 18 }}>Your resume <span className="qd-iv-optional">— recommended</span></p>
            <p className="qd-muted">The technical round asks about YOUR projects and skills — never invented ones.</p>
            <label className="qd-uploader">
              <input type="file" accept=".pdf,.docx,.txt,.md" hidden disabled={resumeBusy} onChange={(e) => e.target.files?.[0] && uploadResume(e.target.files[0])} />
              <b>{resumeBusy ? 'Reading your resume…' : resume ? resume.name : 'Resume — click to browse'}</b>
              <span>{resume ? `${resume.chars.toLocaleString('en-IN')} characters parsed` : 'PDF · DOCX · TXT'}</span>
            </label>
            {resume && (
              <div className="qd-iv-docrow">
                <b>What the interviewer can see from it</b>
                <textarea className="qd-sql" rows={5} value={resume.text.slice(0, 1000)} readOnly aria-label="Parsed resume content" />
              </div>
            )}

            <div className="qd-act__actions">
              <button type="button" className="qd-btn qd-btn--ghost" onClick={() => setStep(2)}>‹ Back</button>
              <button type="button" className={`qd-btn ${docs.length || resume ? 'qd-btn--primary' : 'qd-btn--ghost'}`} onClick={() => setStep(4)}>
                {docs.length || resume ? 'Continue' : 'Skip — no documents'}
              </button>
            </div>
          </section>
        )}

        {/* 5 — Final check */}
        {step === 4 && (
          <section className="qd-iv-room">
            <p className="qd-iv-question">Final check — then the room.</p>
            <ul className="qd-iv-summary">
              <li><span>Company</span><b>{company}</b></li>
              <li><span>Position</span><b>{role}</b></li>
              <li><span>Rounds</span><b>{rounds.map((r) => ROUNDS.find((x) => x.id === r)?.label).join(' → ')}</b></li>
              <li><span>Level</span><b>{level}</b></li>
              <li><span>Interviewer</span><b>{PERSONAS.find((p) => p.id === persona)?.label}</b></li>
              <li><span>Language</span><b>{LANGS.find((l) => l.id === language)?.label}</b></li>
              <li><span>Resume</span><b>{resume ? resume.name : 'Not uploaded — generic questions'}</b></li>
              <li><span>Company documents</span><b>{docs.length ? docs.map((d) => d.name).join(', ') : 'None uploaded'}</b></li>
            </ul>

            <p className="qd-muted" style={{ margin: '14px 0 8px' }}>Conversation language</p>
            <div className="qd-iv-chips">
              {LANGS.map((l) => <button key={l.id} type="button" className={`qd-iv-chip${language === l.id ? ' is-on' : ''}`} onClick={() => setLanguage(l.id)}>{l.label}</button>)}
            </div>

            <div className="qd-act__actions">
              <button type="button" className="qd-btn qd-btn--ghost" onClick={() => setStep(3)}>‹ Back</button>
              <button type="button" className="qd-btn qd-btn--primary" disabled={creating || navigator.onLine === false} onClick={createAndJoin}>
                {creating ? 'Preparing the room…' : 'Join interview'}
              </button>
            </div>
            <p className="qd-muted" style={{ fontSize: 12, margin: '8px 0 0' }}>
              Scores are transparent coaching estimates — not hiring predictions.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
