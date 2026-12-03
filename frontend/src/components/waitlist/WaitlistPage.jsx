import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './waitlist.css';

const GRAD_YEARS = ['2027', '2028', '2029', '2030', '2031', '2032'];
const BRANCHES = ['CSE', 'IT', 'AI', 'Cybersecurity', 'Other'];
const INTERESTS = ['Software', 'Cybersecurity', 'AI'];

const FEATURES = [
  {
    title: 'Big Projects',
    body: 'Ship portfolio-grade builds with AI — the kind recruiters remember.',
    icon: (
      <svg viewBox="0 0 30 30" fill="none" aria-hidden="true">
        <rect x="3" y="16" width="11" height="11" rx="2" stroke="#2078ff" strokeWidth="2" />
        <rect x="16" y="10" width="11" height="17" rx="2" stroke="#2078ff" strokeWidth="2" />
        <rect x="9" y="3" width="11" height="4" rx="2" stroke="#2078ff" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: 'Build Replay',
    body: 'Every project records what you asked the AI, what broke, and how you fixed it.',
    icon: (
      <svg viewBox="0 0 30 30" fill="none" aria-hidden="true">
        <path d="M4 8h16M4 15h11M4 22h16" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M21 12l6 3-6 3z" fill="#22c55e" />
      </svg>
    ),
  },
  {
    title: 'Proof Profile',
    body: 'One verified link that proves the work is yours. Share it anywhere.',
    icon: (
      <svg viewBox="0 0 30 30" fill="none" aria-hidden="true">
        <path d="M12 18l6-6" stroke="#ec685c" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M10 13a4 4 0 015.7-5.7l3.6 3.6A4 4 0 0113.6 16" stroke="#ec685c" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 17a4 4 0 01-5.7 5.7l-3.6-3.6A4 4 0 0116.4 14" stroke="#ec685c" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

const EMPTY_FORM = {
  name: '',
  email: '',
  college: '',
  gradYear: '',
  branch: '',
  interest: '',
};

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'That email doesn’t look right.';
  if (form.college.trim().length < 2) errors.college = 'Which college are you from?';
  if (!GRAD_YEARS.includes(form.gradYear)) errors.gradYear = 'Pick your graduation year.';
  if (!BRANCHES.includes(form.branch)) errors.branch = 'Pick your branch.';
  if (!INTERESTS.includes(form.interest)) errors.interest = 'Pick what you want to build in.';
  return errors;
}

export default function WaitlistPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [joined, setJoined] = useState(null); // server answer on success
  const [count, setCount] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch('/waitlist/count').then((d) => setCount(d.count)).catch(() => setCount(null));
  }, []);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        ref: new URLSearchParams(window.location.search).get('ref') || '',
        company_website: e.target.company_website?.value || '',
      };
      const result = await apiFetch('/waitlist', { method: 'POST', body: JSON.stringify(payload) });
      setJoined(result);
      apiFetch('/waitlist/count').then((d) => setCount(d.count)).catch(() => {});
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inviteLink = joined ? `${window.location.origin}/?ref=${joined.referralCode}` : '';

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // clipboard blocked (non-HTTPS dev): the input still holds the link
      setCopied(false);
    }
  }

  return (
    <main className="wl-page">
      <div className="wl-shell">
        <div className="wl-brand">QUADLY</div>

        <section className="wl-hero">
          <h1>
            Resume is dead.
            <br />
            <span className="proof">Show your proof.</span>
          </h1>
          <p>Build real projects with AI. Get a verified link that gets you hired.</p>
          <div className="wl-count">
            {count === null ? (
              'checking the list…'
            ) : count === 0 ? (
              'The list starts with you'
            ) : (
              <>
                <strong>{count.toLocaleString('en-IN')}</strong> {count === 1 ? 'student' : 'students'} already waiting
              </>
            )}
          </div>
        </section>

        <section className="wl-cards">
          {FEATURES.map((f) => (
            <div className="wl-card" key={f.title}>
              {f.icon}
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </section>

        <section className="wl-formcard">
          {joined ? (
            <div className="wl-success">
              <div className="wl-badge" aria-hidden="true">
                <svg viewBox="0 0 32 32" width="30" height="30" fill="none">
                  <path d="M7 17l6 6 12-13" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2>
                You’re in — founding member <span className="num">#{joined.joinNumber}</span>
              </h2>
              <p>
                Founding members get first access and lifetime founding perks. Invite your friends — every signup
                through your link moves you up the list.
              </p>
              <div className="wl-invite">
                <div className="wl-invite-label">YOUR INVITE LINK</div>
                <div className="wl-invite-row">
                  <input type="text" readOnly value={inviteLink} onFocus={(e) => e.target.select()} aria-label="Your invite link" />
                  <button type="button" className={copied ? 'copied' : ''} onClick={copyInvite}>
                    {copied ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
                <p className="wl-invite-hint">Share it in class groups, WhatsApp, wherever your people are.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2>Join the waitlist</h2>
              <p>Founding members get in first — and stay free forever on the plans they lock in.</p>

              {/* honeypot: humans never see or fill this */}
              <input
                type="text"
                name="company_website"
                className="wl-honeypot"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="wl-field">
                <label htmlFor="wl-name">Full name</label>
                <input id="wl-name" type="text" value={form.name} onChange={set('name')} placeholder="Priya Sharma" autoComplete="name" />
                {errors.name && <div className="wl-error">{errors.name}</div>}
              </div>

              <div className="wl-field">
                <label htmlFor="wl-email">Email</label>
                <input id="wl-email" type="email" value={form.email} onChange={set('email')} placeholder="you@college.edu" autoComplete="email" />
                {errors.email && <div className="wl-error">{errors.email}</div>}
              </div>

              <div className="wl-field">
                <label htmlFor="wl-college">College</label>
                <input id="wl-college" type="text" value={form.college} onChange={set('college')} placeholder="Your college name" />
                {errors.college && <div className="wl-error">{errors.college}</div>}
              </div>

              <div className="wl-row">
                <div className="wl-field">
                  <label htmlFor="wl-year">Graduation year</label>
                  <select id="wl-year" value={form.gradYear} onChange={set('gradYear')}>
                    <option value="">Select year</option>
                    {GRAD_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  {errors.gradYear && <div className="wl-error">{errors.gradYear}</div>}
                </div>
                <div className="wl-field">
                  <label htmlFor="wl-branch">Branch</label>
                  <select id="wl-branch" value={form.branch} onChange={set('branch')}>
                    <option value="">Select branch</option>
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  {errors.branch && <div className="wl-error">{errors.branch}</div>}
                </div>
              </div>

              <div className="wl-field">
                <label>What do you want to build in?</label>
                <div className="wl-pills">
                  {INTERESTS.map((i) => (
                    <label key={i} className="wl-pill">
                      <input
                        type="radio"
                        name="wl-interest"
                        value={i}
                        checked={form.interest === i}
                        onChange={() => {
                          setForm((f) => ({ ...f, interest: i }));
                          setErrors((prev) => ({ ...prev, interest: undefined }));
                        }}
                      />
                      <span>{i}</span>
                    </label>
                  ))}
                </div>
                {errors.interest && <div className="wl-error">{errors.interest}</div>}
              </div>

              {formError && <div className="wl-error">{formError}</div>}

              <button className="wl-submit" type="submit" disabled={submitting}>
                {submitting ? 'Joining…' : 'Join the waitlist'}
              </button>
              <p className="wl-fineprint">Founding member spots are limited. No spam — one launch email, that’s it.</p>
            </form>
          )}
        </section>

        <footer className="wl-foot">#ProofOverResume · coming soon</footer>
      </div>
    </main>
  );
}
