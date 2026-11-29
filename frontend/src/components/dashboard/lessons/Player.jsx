import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Icon } from '../icons.jsx';
import Stage3D from './visuals/Stage3D.jsx';
import TerminalSim from './visuals/TerminalSim.jsx';

/* The micro-screen player — the Duolingo move for our lessons:
   one screen = one visual + one line (≤10 words) + one action
   (tap, drag-match, type, or choose). The written depth from the old
   lesson data lives behind "Explain more". Screens finish → Next. */

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

/* --- the action widgets --- */

function Doors({ doors, act, onOk }) {
  const [open, setOpen] = useState([]);
  const [hit, setHit] = useState(null);
  const tap = (n) => {
    setOpen((o) => (o.includes(n) ? o : [...o, n]));
    if (!act || act.kind !== 'tap') return;
    if (act.pick === n) { setHit(n); onOk(); }
  };
  return (
    <div className="scr-doors">
      {doors.map((d) => (
        <button
          key={d.n}
          type="button"
          className={[
            'scr-door',
            open.includes(d.n) ? ' is-open' : '',
            hit === d.n ? ' is-hit' : '',
          ].join('')}
          onClick={() => tap(d.n)}
        >
          <span className="scr-door__no">:{d.n}</span>
          <span className="scr-door__app">{d.app}</span>
        </button>
      ))}
    </div>
  );
}

function Match({ pairs, onOk }) {
  const rights = [...pairs.map((p) => p[1])].sort();
  const [sel, setSel] = useState(null);
  const [locked, setLocked] = useState([]);
  const [wrong, setWrong] = useState(null);
  const tapLeft = (l) => setSel(l);
  const tapRight = (r) => {
    if (!sel) return;
    const pair = pairs.find((p) => p[0] === sel);
    if (pair && pair[1] === r) {
      const next = [...locked, r];
      setLocked(next);
      setSel(null);
      setWrong(null);
      if (next.length === pairs.length) onOk();
    } else {
      setWrong(r);
      setTimeout(() => setWrong(null), 600);
    }
  };
  return (
    <div className="scr-match">
      <div className="scr-match__col">
        {pairs.map(([l, r]) => (
          <button
            key={l}
            type="button"
            className={`scr-match__item is-left${sel === l ? ' is-sel' : ''}${locked.includes(r) ? ' is-locked' : ''}`}
            disabled={locked.includes(r)}
            onClick={() => tapLeft(l)}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="scr-match__col">
        {rights.map((r) => (
          <button
            key={r}
            type="button"
            className={`scr-match__item${locked.includes(r) ? ' is-locked' : ''}${wrong === r ? ' is-wrong' : ''}`}
            disabled={locked.includes(r)}
            onClick={() => tapRight(r)}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}

function Type({ accept, onOk }) {
  const [v, setV] = useState('');
  const answers = [].concat(accept).map(norm);
  const ok = answers.includes(norm(v));
  return (
    <form
      className="scr-type"
      onSubmit={(e) => { e.preventDefault(); if (ok) onOk(); }}
    >
      <input
        className={`scr-type__input${ok ? ' is-ok' : ''}`}
        value={v}
        placeholder="type it here…"
        onChange={(e) => setV(e.target.value)}
        aria-label="Your answer"
      />
      <button type="submit" className="qs-cta" disabled={!ok}>{ok ? 'That\'s it →' : 'Check'}</button>
    </form>
  );
}

function Choose({ options, ok, onOk }) {
  const [pick, setPick] = useState(null);
  return (
    <div className="scr-choose">
      {options.map((o, i) => {
        const state = pick === null ? '' : (i === ok ? ' is-right' : (pick === i ? ' is-wrong' : ' is-dim'));
        return (
          <button
            key={o}
            type="button"
            className={`scr-choose__opt${state}`}
            disabled={pick === ok}
            onClick={() => { setPick(i); if (i === ok) onOk(); }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Translate({ onOk }) {
  const [v, setV] = useState('');
  const [ip, setIp] = useState(null);
  const hash = (str) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const go = () => {
    const name = norm(v).replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!name) return;
    const h = hash(name);
    setIp(`${(h >> 24) & 255}.${(h >> 16) & 255}.${(h >> 8) & 255}.${h & 255}`);
    setTimeout(() => onOk(), 700);
  };
  return (
    <div className="scr-translate">
      <input
        className="scr-translate__input"
        value={v}
        placeholder="type any website name…"
        aria-label="Website name"
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') go(); }}
      />
      <button type="button" className="qs-cta" onClick={go}>Translate →</button>
      {ip && (
        <p className="scr-translate__out" key={ip}>
          <span>{norm(v).replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
          <Icon name="arrow" size={14} />
          <b>{ip}</b>
        </p>
      )}
    </div>
  );
}

function Stage({ s, onOk }) {
  const [picked, setPicked] = useState(null);
  const act = s.act;
  const isPoint = act && act.kind === 'point';
  const needsTap = act && act.kind === 'tap3d';
  return (
    <div className="scr-stage">
      <Stage3D
        models={s.models}
        talk={s.talk || false}
        point={isPoint ? act.pick : null}
        focus={needsTap ? (picked || act.pick) : (s.focus || null)}
        onPick={(isPoint || needsTap) ? (name) => {
          if (isPoint) {
            onOk(); // guided — the glow is the lesson, any tap counts
            return;
          }
          setPicked(name);
          if (name === act.pick) onOk();
        } : null}
      />
      {needsTap && !picked && <p className="scr-stage__hint">{act.hint || 'Tap the right machine.'}</p>}
      {needsTap && picked && picked !== act.pick && <p className="scr-stage__hint is-no">Not that one — try again.</p>}
      {needsTap && picked === act.pick && <p className="scr-stage__hint is-ok">Yes — that's it.</p>}
 {isPoint && <p className="scr-stage__hint">{act.hint || 'Tap the glowing one.'}</p>}
    </div>
  );
}

/* --- the player --- */
export default function Player({ screens, more, onDone }) {
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const sc = screens[i];
  const scRef = useRef(null);

  useEffect(() => { setOk(!sc?.act); }, [i]); // screens without actions advance freely
  useEffect(() => {
    if (!scRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const tween = gsapIn(scRef.current);
    return () => tween.kill();
  }, [i]);

  const advance = () => {
    if (i < screens.length - 1) { setI(i + 1); setOk(false); }
    else onDone?.();
  };

  const renderVisual = () => {
    switch (sc.v) {
      case 'stage': return <Stage s={sc} onOk={() => setOk(true)} />;
      case 'doors': return <Doors doors={sc.doors} act={sc.act} onOk={() => setOk(true)} />;
      case 'match': return <Match pairs={sc.pairs} onOk={() => setOk(true)} />;
      case 'type': return <Type accept={sc.accept} onOk={() => setOk(true)} />;
      case 'choose': return <Choose options={sc.options} ok={sc.ok} onOk={() => setOk(true)} />;
      case 'translate': return <Translate onOk={() => setOk(true)} />;
      case 'terminal': return <TerminalSim tasks={sc.tasks} />;
      default: return null;
    }
  };

  return (
    <div className="scr" ref={scRef}>
      <div className="scr__dots" aria-label={`Screen ${i + 1} of ${screens.length}`}>
        {screens.map((_, di) => (
          <span key={di} className={`scr__dot${di === i ? ' is-now' : ''}${di < i ? ' is-done' : ''}`} />
        ))}
      </div>

      <div className="scr__stage">{renderVisual()}</div>

      <p className="scr__line" key={`line-${i}`}>{sc.line}</p>

      <div className="scr__foot">
        {ok ? (
          <button type="button" className="qs-cta" onClick={advance}>
            {i < screens.length - 1 ? 'Next →' : 'Finish ✓'}
          </button>
        ) : (
          <span className="scr__wait">{sc.hint || (sc.act ? 'Do the thing above ↑' : '')}</span>
        )}
        {more && (
          <button type="button" className="scr__more" onClick={() => setMoreOpen((o) => !o)}>
            <Icon name={moreOpen ? 'arrow' : 'plus'} size={13} /> Explain more
          </button>
        )}
      </div>

      {moreOpen && more && <div className="scr__depth">{more}</div>}
    </div>
  );
}

function gsapIn(el) {
  return gsap.fromTo(
    el.querySelectorAll('.scr__stage, .scr__line'),
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', stagger: 0.06, clearProps: 'all' },
  );
}
