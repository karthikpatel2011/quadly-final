import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Icon } from '../icons.jsx';
import PacketJourney3D from './visuals/PacketJourney3D.jsx';

/* The lesson renderer. Lessons are DATA (data/<stepId>.js) — sections of
   story, terms, animated flows, 3D scenes, analogies and practice checks —
   and this is the only place that knows how to draw them. Lazy-loaded per
   step, so the bundle only carries the lesson being read. */

import REGISTRY from './registry.js';

const VISUALS = {
  'packet-journey': () => <PacketJourney3D variant="journey" />,
  'dns-lookup': () => <PacketJourney3D variant="dns" />,
  'tcp-handshake': () => <PacketJourney3D variant="tcp" />,
  'ports-map': () => <PacketJourney3D variant="ports" />,
};

function Visual({ variant }) {
  const make = VISUALS[variant];
  return make ? <div className="lsl-visual">{make()}</div> : null;
}

/* The animated flow — steps land one by one (GSAP, reduced-motion aware). */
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
          {s.visual && <Visual variant={s.visual} />}
          <Flow steps={s.steps} />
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

export function hasLesson(id) {
  return Boolean(REGISTRY[id]);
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
  return (
    <div className="lsl">
      {mod.sections.map((s, i) => <Section key={i} s={s} />)}
    </div>
  );
}

export { Section };
