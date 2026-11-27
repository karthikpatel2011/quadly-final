import { Button } from '../ui.jsx';
import Logo from '../Logo.jsx';
import './marketing.css';

/* Squads — the shared-streak feature, explained the way it actually behaves.
   The board below is an illustration (labeled as one); the rules are the real
   ones the server enforces. */

const MEMBERS = [
  { name: 'Priya', note: 'Level 4 · 11-day streak', chip: ['--chip-purple-a', '--chip-purple-b'], days: [1, 1, 1, 1, 1, 1, 1] },
  { name: 'Arjun', note: 'Level 3 · 11-day streak', chip: ['--chip-blue-a', '--chip-blue-b'], days: [1, 1, 0, 1, 1, 1, 1] },
  { name: 'Meera', note: 'Level 3 · 11-day streak', chip: ['--chip-mint-a', '--chip-mint-b'], days: [1, 1, 1, 1, 1, -1, 1] },
  { name: 'Vikram', note: 'Away — back Monday', chip: ['--chip-amber-a', '--chip-amber-b'], days: [1, 1, 1, 1, 0, 0, 0] },
  { name: 'Sana', note: 'Joined this week', chip: ['--chip-pink-a', '--chip-pink-b'], days: [1, 1, 1, 1, 1, 1, 0] },
];

const RULES = [
  {
    title: 'The day counts together',
    text: 'A squad day survives when every member who is around finishes at least one verified task. No partial credit, no free-riding — that is what makes the number mean something.',
  },
  {
    title: 'One freeze a week',
    text: 'One member having a bad day is covered by a single weekly freeze. Two, and the streak honestly breaks. Away after seven silent days, so a ghost never holds the squad hostage.',
  },
  {
    title: 'Nudges with manners',
    text: 'One nudge per pair per day, three a day per sender, and quiet hours from 10 pm to 7 am IST. Mute them any time — the squad still sees your work, not your notifications.',
  },
  {
    title: 'Join by a six-character code',
    text: 'Every squad has an invite code you can share by WhatsApp or link — join straight from signup. The owner can reset it if it leaks.',
  },
  {
    title: 'Milestones worth a small celebration',
    text: 'Seven, fourteen, and thirty days of a shared streak get their own moment. Long streaks are built by groups, not heroes.',
  },
  {
    title: 'Privacy is not a setting you have to find',
    text: 'Your college sees counts, never names — and the youngest members show as initials everywhere, regardless of consent.',
  },
];

export default function SquadsPage() {
  return (
    <main className="mk-page">
      <header className="mk-topbar">
        <a className="mk-logo" href="/" aria-label="Quadly home"><Logo /></a>
        <a className="mk-back" href="/">← Back to home</a>
      </header>

      <div className="mk-wrap">
        <section className="mk-hero">
          <p className="mk-kicker">Squads</p>
          <h1 className="mk-title">Placement is a team sport.</h1>
          <p className="mk-sub">
            A squad of three to five friends shares one streak. You do not have to be the most
            disciplined person in the room — you just have to be in a room where everyone ships
            something every day.
          </p>
          <div className="mk-hero__cta">
            <Button variant="primary" size="md" href="/join">Start your squad →</Button>
          </div>
        </section>

        <section className="mk-board" aria-label="An illustration of a squad week">
          <h2 className="mk-board__title">A squad week, at a glance</h2>
          {MEMBERS.map((m) => (
            <div className="mk-member" key={m.name}>
              <span
                className="mk-member__face"
                style={{ background: `linear-gradient(180deg, var(${m.chip[0]}), var(${m.chip[1]}))` }}
                aria-hidden="true"
              >
                {m.name.charAt(0)}
              </span>
              <span className="mk-member__name">
                {m.name}
                <small>{m.note}</small>
              </span>
              <span className="mk-days" role="img" aria-label={`${m.name}: ${m.days.filter((d) => d === 1).length} of 7 days done`}>
                {m.days.map((d, i) => (
                  <span
                    key={i}
                    className={`mk-day${d === 1 ? ' is-done' : ''}${d === 0 && i === 6 ? ' is-today' : ''}`}
                    style={d === 1 ? { background: `linear-gradient(180deg, var(${m.chip[0]}), var(${m.chip[1]}))` } : undefined}
                  />
                ))}
              </span>
            </div>
          ))}
          <p className="mk-board__note">
            An illustration. Arjun missed Wednesday and the squad’s freeze covered it once;
            Vikram is away; the shared streak lives because the rest shipped.
          </p>
        </section>

        <div className="mk-rules">
          {RULES.map((r) => (
            <article className="mk-rule" key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
