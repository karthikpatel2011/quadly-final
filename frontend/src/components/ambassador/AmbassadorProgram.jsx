import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './ambassador-page.css';
import Logo from '../Logo.jsx';
import { CloudShader } from '../CloudShader.jsx';

const YEARS = ['1st year', '2nd year', '3rd year', '4th year', '5-year integrated'];
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 800;

/* What you will get — clean cards, no icons, nothing but the words. */
const GET = [
  {
    index: '01',
    title: 'Official title and certificate',
    body: 'Your name on your college\u2019s record as its Lead Coordinator, and a signed certificate that names the quarter you led. It reads as real work because it is.',
  },
  {
    index: '02',
    title: 'Early access',
    body: 'Everything new lands on your screen first, with a direct line to the founding team when your campus needs something built or fixed.',
  },
  {
    index: '03',
    title: 'Perks',
    body: 'Quadly Pro free while you lead, a recommendation letter that says exactly what you built on campus, and a ladder as your campus grows — Captain at 25 active friends, Campus Lead at 100.',
  },
];

/* The entry test — three real checks, each with a concrete pass line. */
const TEST = [
  {
    step: '01',
    title: 'Apply in 2 minutes',
    body: 'The form at the bottom of this page — name, college, why you. Read by a person, not a filter.',
    pass: 'Every application gets a reply.',
  },
  {
    step: '02',
    title: 'The host test',
    body: 'Run one 20-minute Catch-the-AI contest with at least ten friends before we confirm you. It\u2019s the actual job in miniature.',
    pass: 'Pass mark: 10 players, one contest.',
  },
  {
    step: '03',
    title: 'The call',
    body: 'Fifteen minutes with the team. We answer everything, you get the invite kit, and your college locks to your name for the quarter.',
    pass: 'Outcome: Lead Coordinator, confirmed.',
  },
];

/* What you actually do — the whole job in four honest rows. */
const DUTIES = [
  ['Share your invite link', 'in the class groups your batch actually reads.'],
  ['Host one contest a month', '~20 minutes, Catch-the-AI, open to every year.'],
  ['Give it two hours a week', 'enough to matter, small enough to keep.'],
  ['Carry the campus\u2019s voice', 'what\u2019s confusing, what\u2019s missing — straight to the team.'],
];

/* One quarter, start to finish — the term runs in weeks, reviewed honestly. */
const TERM = [
  {
    weeks: 'Weeks 1\u20132',
    phase: 'Set up',
    body: 'Onboarding call, your invite link, first share in your class groups.',
  },
  {
    weeks: 'Weeks 3\u201310',
    phase: 'Run it',
    body: 'The monthly contest, the steady invites, feedback moving both ways.',
  },
  {
    weeks: 'Weeks 11\u201312',
    phase: 'The review',
    body: 'Numbers read honestly — active classmates, not signups. Your title renews for the next quarter, steps up, or passes on.',
  },
];

/* The program runs in quarters. Cohorts start Jan / Apr / Jul / Oct; an
   application today joins the next quarter's cohort. Computed, not typed. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function nextCohort(now = new Date()) {
  const year = now.getUTCFullYear();
  const q = Math.floor(now.getUTCMonth() / 3); // 0..3
  const startMonth = q === 3 ? 0 : q * 3 + 3;
  const startYear = q === 3 ? year + 1 : year;
  const label = `${MONTHS[startMonth]}\u2013${MONTHS[startMonth + 2]} ${startYear}`;
  const closes = `end of ${MONTHS[q * 3 + 2]} ${year}`;
  return { label, closes };
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

export default function AmbassadorProgram() {
  const cohort = nextCohort();

  const [year, setYear] = useState('');
  const [message, setMessage] = useState('');
  const [privacy, setPrivacy] = useState(false);
  const [updates, setUpdates] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | done
  const [appId, setAppId] = useState('');

  // Freeze the cohort label after mount so it stays stable for the session.
  const [cohortLabel] = useState(cohort.label);
  const [cohortCloses] = useState(cohort.closes);

  const clearError = (key) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status !== 'idle') return;

    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const college = String(data.get('college') || '').trim();
    const handle = String(data.get('handle') || '').trim();
    const reach = String(data.get('reach') || '').trim();
    const why = message.trim();

    const next = {};
    if (name.length < 2) next.name = 'Please enter your full name.';
    if (!EMAIL_RE.test(email)) next.email = 'Enter a valid email address.';
    if (college.length < 3) next.college = 'Please enter your college name.';
    if (!YEARS.includes(year)) next.year = 'Select your year of study.';
    if (why.length < MESSAGE_MIN) next.message = `Tell us a bit more — at least ${MESSAGE_MIN} characters.`;
    if (!privacy) next.privacy = 'Consent to the Privacy Policy is required to submit.';

    setFormError('');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus('submitting');
    try {
      const res = await apiFetch('/ambassadors/apply', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          college,
          year,
          handle,
          reach,
          message: why,
          consents: { privacy, updates },
        }),
      });
      setAppId(res.id);
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setFormError(err.message);
    }
  };

  return (
    <main className="amb-page">
      {/* ---- Sky: the shader paints the first screen; the words sit in the
           middle of it. Nothing else up here. ---- */}
      <section className="amb-sky" aria-label="Quadly ambassador program">
        <CloudShader className="amb-sky__shader">
          <div className="amb-sky__center">
            <h1 className="amb-sky__title amb-rise">Lead your college</h1>
            <p className="amb-sky__role amb-rise amb-rise--2">Lead coordinator at your college</p>
            <button
              type="button"
              className="amb-sky__apply amb-rise amb-rise--3"
              onClick={() => scrollToId('apply')}
            >
              Apply in 2 minutes.
            </button>
          </div>
        </CloudShader>

        <header className="amb-sky__top">
          <div className="amb-sky__bar">
            <a className="amb-sky__logo" href="/" aria-label="Quadly home"><Logo /></a>
            <nav className="amb-sky__nav" aria-label="Page sections">
              <button type="button" className="amb-sky__link" onClick={() => scrollToId('get')}>What you get</button>
              <button type="button" className="amb-sky__link" onClick={() => scrollToId('test')}>The test</button>
              <button type="button" className="amb-sky__link" onClick={() => scrollToId('term')}>The quarter</button>
              <button type="button" className="amb-sky__link" onClick={() => scrollToId('apply')}>Apply</button>
            </nav>
          </div>
        </header>

        <span className="amb-sky__scrim" aria-hidden="true" />
      </section>

      <div className="amb-body">
        {/* 1 — What you will get */}
        <section className="amb-section" id="get">
          <p className="amb-kicker">The quarterly program</p>
          <h2 className="amb-h2">What you will get</h2>
          <div className="amb-get">
            {GET.map((card) => (
              <article className="amb-card amb-get__card" key={card.title}>
                <span className="amb-get__index">{card.index}</span>
                <h3 className="amb-get__title">{card.title}</h3>
                <p className="amb-get__body">{card.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 2 — The entry test */}
        <section className="amb-section" id="test">
          <p className="amb-kicker">How you get in</p>
          <h2 className="amb-h2">The entry test</h2>
          <p className="amb-section__sub">
            Three checks, in order. No forms that go nowhere, no essays — the
            test is the job itself, shrunk to fit an afternoon.
          </p>
          <div className="amb-test">
            {TEST.map((step) => (
              <article className="amb-card amb-test__step" key={step.step}>
                <span className="amb-test__num">{step.step}</span>
                <h3 className="amb-test__title">{step.title}</h3>
                <p className="amb-test__body">{step.body}</p>
                <p className="amb-test__pass">{step.pass}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 3 — What you actually do */}
        <section className="amb-section" id="do">
          <p className="amb-kicker">The commitment</p>
          <h2 className="amb-h2">What you actually do</h2>
          <div className="amb-card amb-do">
            {DUTIES.map(([lead, rest]) => (
              <div className="amb-do__row" key={lead}>
                <p className="amb-do__lead">{lead}</p>
                <p className="amb-do__rest">{rest}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 — One quarter, start to finish */}
        <section className="amb-section" id="term">
          <p className="amb-kicker">The term</p>
          <h2 className="amb-h2">One quarter, start to finish</h2>
          <p className="amb-section__sub">
            The program runs in cohorts — Jan–Mar, Apr–Jun, Jul–Sep,
            Oct–Dec. Lead for one term, or keep the seat as long as the
            review says you earned it.
          </p>
          <div className="amb-term">
            {TERM.map((phase) => (
              <article className="amb-term__phase" key={phase.weeks}>
                <span className="amb-term__weeks">{phase.weeks}</span>
                <h3 className="amb-term__name">{phase.phase}</h3>
                <p className="amb-term__body">{phase.body}</p>
              </article>
            ))}
          </div>
          <div className="amb-cohort">
            <span className="amb-cohort__dot" aria-hidden="true" />
            <p className="amb-cohort__text">
              You’re applying for the <strong>{cohortLabel}</strong> cohort
              — applications close {cohortCloses}.
            </p>
          </div>
        </section>

        {/* 5 — Apply */}
        <section className="amb-section amb-section--apply" id="apply">
          <p className="amb-kicker">Apply</p>
          <h2 className="amb-h2">Apply for the {cohortLabel} cohort</h2>
          <p className="amb-section__sub">
            One lead coordinator per college. About two minutes, really.
          </p>

          <div className="amb-card amb-formcard">
            {status === 'done' ? (
              <div className="amb-success" role="status">
                <span className="amb-success__mark" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="26" height="26">
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3 className="amb-success__title">Application received</h3>
                <p className="amb-success__idline">
                  Your application id: <span className="amb-success__id">{appId}</span>
                </p>
                <p className="amb-success__note">We review every application within a few days.</p>
                <a className="amb-success__home" href="/">Back to home</a>
              </div>
            ) : (
              <form className="amb-form" onSubmit={onSubmit} onInput={() => setFormError('')} noValidate>
                <div className="amb-row">
                  <label className={`amb-field ${errors.name ? 'has-error' : ''}`}>
                    <span className="amb-label">Full name</span>
                    <input className="amb-input" name="name" type="text" placeholder="e.g. Ananya Rao" onInput={() => clearError('name')} />
                  </label>
                  <label className={`amb-field ${errors.email ? 'has-error' : ''}`}>
                    <span className="amb-label">Email</span>
                    <input className="amb-input" name="email" type="email" placeholder="you@college.edu" autoComplete="email" onInput={() => clearError('email')} />
                  </label>
                </div>

                <label className={`amb-field ${errors.college ? 'has-error' : ''}`}>
                  <span className="amb-label">College</span>
                  <input className="amb-input" name="college" type="text" placeholder="e.g. CBIT Hyderabad" onInput={() => clearError('college')} />
                </label>

                <fieldset className={`amb-field amb-years ${errors.year ? 'has-error' : ''}`}>
                  <legend className="amb-label">Year</legend>
                  <div className="amb-years__chips" role="radiogroup" aria-label="Year of study">
                    {YEARS.map((y) => (
                      <label className={`amb-year ${year === y ? 'is-on' : ''}`} key={y}>
                        <input
                          className="amb-year__native"
                          type="radio"
                          name="year"
                          value={y}
                          checked={year === y}
                          onChange={() => {
                            setYear(y);
                            clearError('year');
                          }}
                        />
                        {y}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="amb-row">
                  <label className="amb-field">
                    <span className="amb-label">GitHub handle <span className="amb-label__opt">(optional)</span></span>
                    <input className="amb-input" name="handle" type="text" placeholder="@yourhandle" onInput={() => clearError('handle')} />
                  </label>
                  <label className="amb-field">
                    <span className="amb-label">Audience you can reach — rough is fine</span>
                    <input className="amb-input" name="reach" type="text" placeholder="e.g. ~200 in class groups" onInput={() => clearError('reach')} />
                  </label>
                </div>

                <label className={`amb-field ${errors.message ? 'has-error' : ''}`}>
                  <span className="amb-label">Why you?</span>
                  <textarea
                    className="amb-input amb-textarea"
                    name="message"
                    rows="4"
                    maxLength={MESSAGE_MAX}
                    placeholder="Clubs you run, groups you can reach, what you'd try first…"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      clearError('message');
                    }}
                  />
                  <span className="amb-counter" aria-live="polite">
                    <span>{message.length}/{MESSAGE_MAX}</span>
                    <span className={message.length >= MESSAGE_MIN ? 'is-ok' : 'is-low'}>
                      minimum {MESSAGE_MIN} characters
                    </span>
                  </span>
                </label>

                <div className={`amb-consent ${errors.privacy ? 'has-error' : ''}`}>
                  <input
                    id="amb-consent-privacy"
                    type="checkbox"
                    checked={privacy}
                    onChange={(e) => {
                      setPrivacy(e.target.checked);
                      clearError('privacy');
                    }}
                  />
                  <p>
                    <label htmlFor="amb-consent-privacy">I have read the </label>
                    <a href="/privacy">Privacy Policy</a>
                    <label htmlFor="amb-consent-privacy">
                      {' '}and consent to Quadly processing my application data to evaluate this
                      application.
                    </label>
                  </p>
                </div>
                {errors.privacy ? <p className="amb-field__error">{errors.privacy}</p> : null}

                <div className="amb-consent">
                  <input
                    id="amb-consent-updates"
                    type="checkbox"
                    checked={updates}
                    onChange={(e) => setUpdates(e.target.checked)}
                  />
                  <p>
                    <label htmlFor="amb-consent-updates">Send me ambassador program updates by email.</label>
                  </p>
                </div>

                {formError ? <p className="amb-form__alert" role="alert">{formError}</p> : null}

                <button type="submit" className="amb-submit" disabled={status === 'submitting'}>
                  {status === 'submitting' ? 'Submitting…' : 'Submit application'}
                </button>
              </form>
            )}
          </div>
        </section>

        <footer className="amb-footer">
          <a className="amb-footer__logo" href="/"><Logo /></a>
          <span>Lead it on your campus.</span>
        </footer>
      </div>
    </main>
  );
}
