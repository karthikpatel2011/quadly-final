import { Button, FeatureCard } from '../ui.jsx';
import { Icon } from '../dashboard/icons.jsx';
import Logo from '../Logo.jsx';
import './marketing.css';

/* Features — the real, shipped feature set, one card each. Copy stays honest:
   verified results, scripted-fallback engines, and free-plan facts are stated
   the way the product actually behaves. */

const FEATURES = [
  {
    icon: 'plan', chip: ['--chip-purple-a', '--chip-purple-b'], tag: 'Plan',
    title: 'A 90-day plan you can actually keep',
    text: 'Ninety seconds of onboarding builds a 13-week plan around your daily time, your practice window, and the date that matters. Three missions a day — each one closed by finished, verified work, not by a checkbox you can tap for free.',
  },
  {
    icon: 'zap', chip: ['--chip-amber-a', '--chip-amber-b'], tag: 'Daily drill',
    title: 'The daily drill',
    text: 'Five minutes from a real outage: one log, one chart, one question. A streak that survives with one freeze a week and an honest rescue — and the daily habit is never paywalled.',
  },
  {
    icon: 'incident', chip: ['--chip-orange-a', '--chip-orange-b'], tag: 'Incident room',
    title: 'Handle a real incident',
    text: 'Play the on-call engineer in incidents modeled on public postmortems. Check evidence, spend simulated minutes, catch cascades, and call the root cause — scored in code across seven dimensions, never by a guess.',
  },
  {
    icon: 'postmortem', chip: ['--chip-blue-a', '--chip-blue-b'], tag: 'Write-up',
    title: 'Postmortems that read like work',
    text: 'Write the blameless write-up against a rubric — specific, actionable, and rooted in the right call. Then defend your decisions under questioning. The critique is labeled honestly: AI when configured, rules when not.',
  },
  {
    icon: 'record', chip: ['--chip-green-a', '--chip-green-b'], tag: 'Work record',
    title: 'A work record worth sharing',
    text: 'Every handled incident becomes a private work record: the timeline, your hypothesis, the postmortem, the defend score. When you are ready, one link makes it public — no email attached.',
  },
  {
    icon: 'mics', chip: ['--chip-lime-a', '--chip-lime-b'], tag: 'Interviews',
    title: 'The interview twin',
    text: 'Upload your resume and the target company’s own documents, pick a persona, and practice by voice. It asks about your real projects, in your language — and the report shows exactly how you were scored.',
  },
  {
    icon: 'squad', chip: ['--chip-mint-a', '--chip-mint-b'], tag: 'Squads',
    title: 'Squads that keep the streak alive',
    text: 'Three to five friends share one streak. A day counts when everyone does the work, one freeze a week covers a bad day, and nudges stay gentle — capped, and never at midnight.',
  },
  {
    icon: 'target', chip: ['--chip-pink-a', '--chip-pink-b'], tag: 'Opportunities',
    title: 'Opportunities without the spam',
    text: 'A short list of admin-verified listings with honest deadlines, and a private tracker that follows your application from saved to offer. No scraping, no inflated counts.',
  },
  {
    icon: 'projects', chip: ['--chip-sky-a', '--chip-sky-b'], tag: 'Projects',
    title: 'Project doctor',
    text: 'A deterministic checklist for the repo you are about to put on your resume: real link, working demo, a blurb that says something, a metric, a stack worth asking about.',
  },
];

export default function FeaturesPage() {
  return (
    <main className="mk-page">
      <header className="mk-topbar">
        <a className="mk-logo" href="/" aria-label="Quadly home"><Logo /></a>
        <a className="mk-back" href="/">← Back to home</a>
      </header>

      <div className="mk-wrap">
        <section className="mk-hero">
          <p className="mk-kicker">Features</p>
          <h1 className="mk-title">Everything a placement season needs. Nothing it doesn’t.</h1>
          <p className="mk-sub">
            Quadly is one daily loop: a plan that knows your date, practice that feels like
            the job, interviews that use your real resume, and a squad that keeps you honest.
          </p>
          <div className="mk-hero__cta">
            <Button variant="primary" size="md" href="/join">Join the waitlist →</Button>
          </div>
        </section>

        <div className="mk-grid">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title}>
              <div className="mk-cardhead">
                <span
                  className="mk-chip"
                  style={{ background: `linear-gradient(180deg, var(${f.chip[0]}), var(${f.chip[1]}))` }}
                  aria-hidden="true"
                >
                  <Icon name={f.icon} size={22} strokeWidth={2} />
                </span>
                <span className="mk-cardtag">{f.tag}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </FeatureCard>
          ))}
        </div>
      </div>
    </main>
  );
}
