import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Icon } from '../icons.jsx';
import PacketJourney3D from './visuals/PacketJourney3D.jsx';
import TerminalSim from './visuals/TerminalSim.jsx';
import REGISTRY, { hasLesson } from './registry.js';
import Player from './Player.jsx';
import { SCREENS, hasScreens } from './screens/index.js';

/* The lesson renderer — EXPERIENCE FIRST. If a lesson has a hero (the
   playable 3D world or the live terminal), that leads the screen and the
   flow's captions ride on it; the written story demotes into an optional
   "read the details" drawer. Lessons are DATA (data/<stepId>.js). */

const VISUALS = {
  'packet-journey': 'journey',
  'dns-lookup': 'dns',
  'tcp-handshake': 'tcp',
  'ports-map': 'ports',
};

const HOP_COUNT = { journey: 4, dns: 4, tcp: 3, ports: 2 };

const TERMINAL_LESSONS = {
  'linux-basics': ['whoami', 'ls /var/log', 'cat /var/log/auth.log', 'mkdir projects'],
  'linux-permissions': ['whoami', 'cat /etc/passwd', 'ls /home', 'cd /var/log && ls'],
};

/* The playable 3D tour: one caption per hop, Next/Back in your hands. */
function Tour3D({ variant, steps }) {
  const count = HOP_COUNT[variant] || 4;
  const [idx, setIdx] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = ref.current.querySelector('.lsl-tour__cap');
    if (!el) return undefined;
    const tween = gsap.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
    return () => tween.kill();
  }, [idx]);
  const caption = steps[Math.min(idx, steps.length - 1)];
  return (
    <div className="lsl-tour" ref={ref}>
      <PacketJourney3D variant={variant} hop={idx} />
      <div className="lsl-tour__hud">
        <div className="lsl-tour__cap">{caption}</div>
        <div className="lsl-tour__nav">
          <button type="button" className="lsl-tour__btn" disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))}>← Back</button>
          <span className="lsl-tour__dots" aria-hidden="true">
            {Array.from({ length: count }).map((_, i) => (
              <span key={i} className={`lsl-tour__dot${i === idx ? ' is-now' : ''}${i < idx ? ' is-done' : ''}`} />
            ))}
          </span>
          {idx < count - 1 ? (
            <button type="button" className="lsl-tour__btn is-go" onClick={() => setIdx((i) => Math.min(count - 1, i + 1))}>Next hop →</button>
          ) : (
            <span className="lsl-tour__end"><Icon name="check" size={14} /> The whole trip — drag the scene, it's yours</span>
          )}
        </div>
      </div>
      <p className="lsl-tour__hint">Drag to orbit · scroll to zoom</p>
    </div>
  );
}

function Flow({ steps }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const tween = gsap.from(ref.current.querySelectorAll('.lsl-flow__step'), {
      opacity: 0, y: 16, duration: 0.5, ease: 'power2.out', stagger: 0.35, clearProps: 'all',
    });
    return () => tween.kill();
  }, [steps]);
  return (
    <ol className="lsl-flow" ref={ref}>
      {steps.map((s, i) => (
        <li key={i} className="lsl-flow__step">
          <span className="lsl-flow__no">{i + 1}</span>
          <span className="lsl-flow__text">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/* Quick practice inside the lesson — tap an option, see the why instantly.
   Doesn't count; the graded test lives in Prove. */
function MiniCheck({ items }) {
  const [picks, setPicks] = useState({});
  return (
    <div className="lsl-check">
      <p className="lsl-check__tag"><Icon name="zap" size={13} /> Quick practice — doesn't count, the real test comes at Prove</p>
      {items.map((q, qi) => {
        const pick = picks[qi];
        return (
          <div key={qi} className="lsl-check__q">
            <p className="lsl-check__qt">{q.q}</p>
            <div className="lsl-check__opts">
              {q.options.map((o, oi) => {
                const state = pick === undefined ? '' : (oi === q.answer ? ' is-right' : (pick === oi ? ' is-wrong' : ' is-dim'));
                return (
                  <button
                    key={o}
                    type="button"
                    className={`lsl-check__opt${state}`}
                    disabled={pick !== undefined}
                    onClick={() => setPicks((p) => ({ ...p, [qi]: oi }))}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {pick !== undefined && (
              <p className={`lsl-check__why ${pick === q.answer ? ' is-right' : ' is-wrong'}`}>
                {pick === q.answer ? 'Exactly. ' : 'Not that one. '}{q.why}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

// The story sections — real teaching, but optional next to the experience.
const READ_KINDS = new Set(['story', 'terms', 'analogy', 'example', 'compare']);

function Section({ s }) {
  switch (s.kind) {
    case 'story':
      return (
        <section className="lsl-sec">
          {s.heading && <h3 className="lsl-sec__head">{s.heading}</h3>}
          {s.body.map((p, i) => <p key={i} className="lsl-sec__p">{p}</p>)}
        </section>
      );
    case 'analogy':
      return (
        <aside className="lsl-analogy">
          <span className="lsl-analogy__tag">Think of it like</span>
          <p>{s.text}</p>
        </aside>
      );
    case 'example':
      return (
        <aside className="lsl-example">
          <span className="lsl-example__tag">From real life</span>
          {s.body.map((p, i) => <p key={i}>{p}</p>)}
        </aside>
      );
    case 'terms':
      return (
        <section className="lsl-sec">
          <h3 className="lsl-sec__head">{s.heading || 'Words you\'ll hear now'}</h3>
          <dl className="lsl-terms">
            {s.items.map(([term, def]) => (
              <div key={term} className="lsl-terms__row">
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case 'flow':
      return (
        <section className="lsl-sec">
          <h3 className="lsl-sec__head">{s.heading}</h3>
          {s.visual && VISUALS[s.visual] && <Tour3D variant={VISUALS[s.visual]} steps={s.steps} />}
          {!s.visual && <Flow steps={s.steps} />}
        </section>
      );
    case 'keys':
      return (
        <section className="lsl-sec">
          <h3 className="lsl-sec__head">{s.heading || 'Remember these'}</h3>
          <ul className="lsl-keys">
            {s.points.map((p, i) => (
              <li key={i}><Icon name="check" size={14} /> {p}</li>
            ))}
          </ul>
        </section>
      );
    case 'compare':
      return (
        <section className="lsl-sec">
          <h3 className="lsl-sec__head">{s.heading}</h3>
          <div className="lsl-compare" role="table">
            {s.rows.map((r, i) => (
              <div key={i} className="lsl-compare__row" role="row">
                {r.map((cell, ci) => (
                  <span key={ci} role="cell" className={`lsl-compare__cell${ci === 0 ? ' is-head' : ''}`}>{cell}</span>
                ))}
              </div>
            ))}
          </div>
        </section>
      );
    case 'scenario':
      return (
        <aside className="lsl-scenario">
          <span className="lsl-scenario__tag">You're on the job</span>
          {s.body.map((p, i) => <p key={i}>{p}</p>)}
        </aside>
      );
    case 'check':
      return <MiniCheck items={s.items} />;
    case 'remember':
      return (
        <aside className="lsl-remember">
          <span className="lsl-remember__tag">Carry this with you</span>
          <ul>{s.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </aside>
      );
    default:
      return null;
  }
}

export default function LessonBody({ id }) {
  const loader = REGISTRY[id];
  const [mod, setMod] = useState(null);
  useEffect(() => {
    if (!loader) return undefined;
    let live = true;
    loader().then((m) => { if (live) setMod(m.default); }).catch(() => { if (live) setMod(null); });
    return () => { live = false; };
  }, [loader]);

  if (!loader || !mod) return null;

  // The micro-screen player owns lessons that have a screens script —
  // one picture, one line, one action; the old data becomes the depth.
  if (hasScreens(id)) {
    const reading = (
      <>
        {mod.sections.map((s, i) => <Section key={i} s={s} />)}
      </>
    );
    return <Player screens={SCREENS[id].screens} more={reading} />;
  }

  // The hero: the 3D tour if this lesson flies, the live terminal if it types.
  const heroFlow = mod.sections.find((s) => s.kind === 'flow' && s.visual && VISUALS[s.visual]);
  const terminalTasks = TERMINAL_LESSONS[id];

  const rest = mod.sections.filter((s) => s !== heroFlow);
  const visible = rest.filter((s) => !READ_KINDS.has(s.kind));
  const reading = rest.filter((s) => READ_KINDS.has(s.kind));

  return (
    <div className="lsl">
      {heroFlow && <Tour3D variant={VISUALS[heroFlow.visual]} steps={heroFlow.steps} />}
      {terminalTasks && <TerminalSim tasks={terminalTasks} />}
      {visible.map((s, i) => <Section key={i} s={s} />)}
      {reading.length > 0 && (
        <details className="lsl-more">
          <summary>Read the full story — optional, for the curious</summary>
          <div className="lsl-more__body">
            {reading.map((s, i) => <Section key={i} s={s} />)}
          </div>
        </details>
      )}
    </div>
  );
}

export { Section, hasLesson };
