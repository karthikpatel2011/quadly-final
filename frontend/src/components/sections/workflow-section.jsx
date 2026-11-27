import './workflow-section.css';

/* Workflow section — the block-portfolio-9 design rebuilt for Quadly's stack
   (JS + plain CSS + tokens; the template's shadcn/Tailwind chrome is
   reproduced as classes pf9-* — "pf" alone belongs to the Profile page). The header carries the big statement —
   the template's "View Portfolio" button is removed by request; the hero
   keeps the waitlist CTA. Each card expands the feature with a small
   mono list, per the request. Art stays the product's own: the ID badge,
   the daily tickets, the AI terminal, the proof record. */

const CARDS = [
  {
    tone: 'c1',
    wide: true,
    title: 'You join a security team that runs on AI',
    description:
      'Day one, you\u2019re hired at a simulated security operations centre \u2014 an ID card, a ticket queue of real alerts, and a manager who hands you work, not reading.',
    feats: ['ID card', 'live ticket queue', 'your manager'],
    art: 'hire',
  },
  {
    tone: 'c2',
    wide: false,
    title: '15 minutes of daily work',
    description:
      'One ticket in the morning message \u2014 triage an alert, trace it, raise it with proof. Keep the streak; freeze it when life happens.',
    feats: ['daily ticket', 'streak', 'weekly freeze'],
    art: 'daily',
  },
  {
    tone: 'c3',
    wide: false,
    title: 'Learn both: defence and AI',
    description:
      'One day you triage incidents; the next you build the automation that triages them for you. AI with the three rules \u2014 context, plan, verify \u2014 cybersecurity by doing both.',
    feats: ['incident drills', 'your automations', '3 AI rules'],
    art: 'ai',
  },
  {
    tone: 'c4',
    wide: true,
    title: 'Leave with proof, not promises',
    description:
      'STAR stories, a machine-verified work record, and a skills passport \u2014 labelled honestly as a simulation.',
    feats: ['STAR stories', 'work record', 'skills passport'],
    art: 'proof',
  },
];

function CardArt({ kind }) {
  if (kind === 'hire') {
    return (
      <div className="wf-hire" aria-hidden="true">
        <span className="wf-hire__badge">
          <span className="wf-hire__photo">D1</span>
          <span className="wf-hire__id">
            <span className="wf-hire__company">SETU FREIGHT</span>
            <span className="wf-hire__name">You — SDE Intern</span>
          </span>
          <span className="wf-hire__serial">ID-0417</span>
        </span>
        <span className="wf-hire__cmd">
          $ git clone https://github.com/setu-freight/ops-console.git
        </span>
        <span className="wf-hire__msg">
          <span className="wf-hire__dot" /> Your manager messaged you
        </span>
      </div>
    );
  }
  if (kind === 'daily') {
    return (
      <div className="wf-daily" aria-hidden="true">
        <div className="wf-daily__row"><span className="wf-daily__check" /> Ship the tracking fix</div>
        <div className="wf-daily__row"><span className="wf-daily__check" /> Raise the ticket</div>
        <div className="wf-daily__row"><span className="wf-daily__check wf-daily__check--open" /> Ship the offset fix — today</div>
        <span className="wf-daily__flame">🔥 12</span>
      </div>
    );
  }
  if (kind === 'ai') {
    return (
      <div className="wf-ai" aria-hidden="true">
        <span className="wf-ai__line"><b>you → ai</b> here's the log. plan first.</span>
        <span className="wf-ai__line"><b>ai → you</b> root cause found. plan: 3 steps.</span>
        <span className="wf-ai__line"><b>you → ai</b> walking it, one step at a time.</span>
        <span className="wf-ai__line wf-ai__line--ok"><b>checks</b> 3/3 passing ✓</span>
      </div>
    );
  }
  return (
    <div className="wf-proof" aria-hidden="true">
      <span className="wf-proof__story">"Tell me about a time you disagreed…"</span>
      <span className="wf-proof__row"><span className="wf-proof__check" /> 6 STAR stories</span>
      <span className="wf-proof__row"><span className="wf-proof__check" /> Verified work record</span>
      <span className="wf-proof__row"><span className="wf-proof__check" /> Skills passport</span>
      <span className="wf-proof__row"><span className="wf-proof__check" /> Labelled honestly: a simulation</span>
    </div>
  );
}

export default function WorkflowSection() {
  return (
    <section className="pf9-section">
      <div className="container">
        <header className="pf9-head">
          <div className="pf9-head__text">
            <h2 className="pf9-head__title">
              A simulated first job, <br className="pf9-head__br" />
              start to finish.
            </h2>
            <p className="pf9-head__sub">
              Quadly puts you inside a fictional company — a manager, real
              tickets, honest reviews — so you leave with proof, not just
              practice.
            </p>
          </div>
        </header>

        <div className="pf9-grid">
          {CARDS.map((card) => (
            <article
              key={card.title}
              className={`pf9-card pf9-card--${card.tone}${card.wide ? ' pf9-card--wide' : ''}`}
            >
              <div className="pf9-card__text">
                <h3 className="pf9-card__title">{card.title}</h3>
                <p className="pf9-card__desc">{card.description}</p>
                <ul className="pf9-card__feats">
                  {card.feats.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </div>
              <div className="pf9-card__art">
                <CardArt kind={card.art} />
              </div>
            </article>
          ))}
        </div>

        <div className="wf-about" aria-label="About the team">
          <p className="wf-about__label">About</p>
          <p className="wf-about__text">
            Quadly is built in the open with students from tier-2 and tier-3
            colleges — tested with them before anyone pays, and changed by
            what they say. The team is small, the build notes are public, and
            nothing ships with fake numbers.
          </p>
          <a className="wf-about__link" href="/contact">Say hello →</a>
        </div>
      </div>
    </section>
  );
}
