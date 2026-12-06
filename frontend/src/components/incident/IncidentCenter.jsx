import { useEffect, useMemo, useRef, useState } from 'react';

/* The center stage: one view per rail tab. Everything here is presentational
   — data comes from tonight's incident, tracking happens via data-clue
   attributes the shell observes. */

export function Briefing({ incident }) {
  const b = incident.briefing;
  return (
    <div className="inc-view">
      <p className="inc-label">The alert</p>
      <p className="inc-brief__alert">{b.alert}</p>

      <p className="inc-label">Affected</p>
      <div className="inc-chips">
        {b.affected.map((a) => <span key={a} className="inc-chip">{a}</span>)}
      </div>

      <p className="inc-label">From your manager</p>
      <div className="inc-mgr" data-clue="mgr-rule">
        <span className="inc-mgr__avatar" aria-hidden="true">P</span>
        <p className="inc-mgr__text">{b.managerMessage}</p>
      </div>

      <p className="inc-label">Where to start</p>
      <ol className="inc-startlist">
        <li>Follow one order in <b>Logs</b> — 07:52 is where it gets loud.</li>
        <li>Check <b>Deploy history</b> for what shipped this morning.</li>
        <li>Skim the <b>Runbook</b> — then propose your fix in the AI panel.</li>
      </ol>
    </div>
  );
}

function Sparkline({ label, unit, points }) {
  const w = 280;
  const h = 44;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = w / (points.length - 1);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(h - 4 - ((p - min) / span) * (h - 8)).toFixed(1)}`).join(' ');
  const current = points[points.length - 1];
  return (
    <div className="inc-chart">
      <div className="inc-chart__head">
        <span className="inc-chart__label">{label}</span>
        <span className="inc-chart__value">{current}<small>{unit}</small></span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="inc-chart__svg" aria-label={`${label} chart`}>
        <path d={path} fill="none" stroke="var(--inc-accent)" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

export function Dashboards({ incident }) {
  const c = incident.charts;
  return (
    <div className="inc-view">
      <p className="inc-label">Payments dashboard — last 30 minutes</p>
      <div className="inc-charts">
        <Sparkline label={c.errorsPerMin.label} unit={c.errorsPerMin.unit} points={c.errorsPerMin.points} />
        <Sparkline label={c.successRate.label} unit={c.successRate.unit} points={c.successRate.points} />
        <Sparkline label={c.responseTime.label} unit={c.responseTime.unit} points={c.responseTime.points} />
      </div>
      <p className="inc-note">The spike starts between 07:45 and 07:55. Everything before it is steady.</p>
    </div>
  );
}

const LEVELS = ['ALL', 'INFO', 'WARN', 'ERROR'];

export function Logs({ incident }) {
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('ALL');
  const [copied, setCopied] = useState(null);

  const rows = useMemo(() => incident.logs.filter((l) => {
    if (level !== 'ALL' && l.level !== level) return false;
    if (q && !l.msg.toLowerCase().includes(q.toLowerCase()) && !l.ts.includes(q)) return false;
    return true;
  }), [incident.logs, q, level]);

  function highlight(msg) {
    if (!q) return msg;
    const i = msg.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) return msg;
    return <>{msg.slice(0, i)}<mark>{msg.slice(i, i + q.length)}</mark>{msg.slice(i + q.length)}</>;
  }

  function copy(line) {
    navigator.clipboard?.writeText(`${line.ts} ${line.level} ${line.msg}`).catch(() => {});
    setCopied(line.ts + line.msg);
    setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div className="inc-view">
      <div className="inc-logs__bar">
        <input
          className="inc-input inc-logs__search"
          type="search"
          placeholder="Search logs — try an order id or 'timeout'"
          aria-label="Search logs"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="inc-seg" role="group" aria-label="Filter by level">
          {LEVELS.map((l) => (
            <button key={l} type="button" className={`inc-seg__btn${level === l ? ' is-on' : ''}`} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="inc-logs" data-clue="log-repeat">
        {rows.length === 0 && <p className="inc-empty">No lines match. Clear the search or widen the level.</p>}
        {rows.map((l, i) => (
          <div key={`${l.ts}-${i}`} className={`inc-logrow is-${l.level.toLowerCase()}`}>
            <span className="inc-logrow__ts">{l.ts}</span>
            <span className="inc-logrow__level">{l.level}</span>
            <span className="inc-logrow__msg">{highlight(l.msg)}</span>
            <button type="button" className="inc-copybtn" onClick={() => copy(l)} aria-label={`Copy log line ${l.ts}`}>
              {copied === l.ts + l.msg ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Deploys({ incident }) {
  return (
    <div className="inc-view">
      <p className="inc-label">Deploy history — last 3 days</p>
      <div className="inc-timeline">
        {incident.deploys.map((d) => (
          <div key={d.time + d.summary} className="inc-deploy" data-clue={d.clue || undefined}>
            <span className="inc-deploy__dot" aria-hidden="true" />
            <span className="inc-deploy__time">{d.time}</span>
            <span className="inc-deploy__author">{d.author}</span>
            <span className="inc-deploy__summary">{d.summary}</span>
          </div>
        ))}
      </div>
      <p className="inc-note">A deploy that ships before an incident starts is a suspect, not a cause.</p>
    </div>
  );
}

export function TeamChat({ incident }) {
  return (
    <div className="inc-view">
      <p className="inc-label">Team chat — #incident-payments</p>
      <div className="inc-thread">
        {incident.chat.map((m, i) => (
          <div key={i} className="inc-msg" data-clue={m.clue || undefined}>
            <span className="inc-msg__avatar" aria-hidden="true">{m.from[0].toUpperCase()}</span>
            <div className="inc-msg__body">
              <p className="inc-msg__head">
                <b>{m.role}</b>
                <span>{m.from}@quadly</span>
                <time>{m.at}</time>
              </p>
              <p className="inc-msg__text">{m.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Runbook({ incident }) {
  const rb = incident.runbook;
  return (
    <div className="inc-view">
      <p className="inc-label">Runbook</p>
      <article className="inc-runbook">
        <h3 className="inc-runbook__title">{rb.title}</h3>
        <p className="inc-runbook__updated">{rb.updated}</p>
        {rb.sections.map((s) => (
          <section key={s.heading} className="inc-runbook__section" data-clue={s.clue || undefined}>
            <h4>{s.heading}</h4>
            <p>{s.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}

// The fake checkout: click Pay and watch the double charge happen.
export function CustomerApp({ incident }) {
  const co = incident.checkout;
  const [step, setStep] = useState(0); // how many flow lines have played
  const timers = useRef([]);

  function pay() {
    timers.current.forEach(clearTimeout);
    setStep(1);
    timers.current = co.flows.slice(1).map((f, i) =>
      setTimeout(() => setStep(i + 2), Number(f.at) * 1000));
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const done = step >= co.flows.length;

  return (
    <div className="inc-view">
      <p className="inc-label">Customer app — shop.quadly.test</p>
      <div className="inc-shop">
        <div className="inc-shop__card">
          <p className="inc-shop__item">{co.item}</p>
          <p className="inc-shop__price">₹{co.price.toLocaleString('en-IN')}</p>
          <button type="button" className="inc-btn inc-btn--accent" disabled={step > 0 && !done} onClick={pay}>
            {step === 0 ? `Pay ₹${co.price.toLocaleString('en-IN')}` : done ? 'Run it again' : 'Processing…'}
          </button>
          <div className="inc-shop__flow" aria-live="polite">
            {co.flows.slice(0, step).map((f) => (
              <p key={f.line} className={`inc-shop__line${f.bad ? ' is-bad' : ''}`}>
                <span>{f.at}</span>{f.line}
              </p>
            ))}
          </div>
        </div>

        <div className="inc-shop__history">
          <p className="inc-shop__histtitle">Order history (what the customer sees)</p>
          {co.history.map((o) => (
            <div key={o.label} className="inc-order">
              <span className="inc-order__label">{o.label}</span>
              <span className="inc-order__charges">
                {o.charges.map((t, i) => <span key={t} className={`inc-txn${i > 0 ? ' is-dup' : ''}`}>{t}</span>)}
              </span>
            </div>
          ))}
          {done && <p className="inc-note is-bad">Two charges, one order — reproduced. Now find why.</p>}
        </div>
      </div>
    </div>
  );
}

// Tiny JS/JSON highlighter: comments, strings, keywords, numbers — enough
// for reading, nothing more. ONE pass with alternation, so replacements
// never re-match inside earlier injected markup.
function hl(code) {
  const esc = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(
    /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(const|let|async|await|function|return|if|else|for|of|new|require|module|exports|try|catch|true|false)\b|\b(\d+(?:\.\d+)?)\b/g,
    (m, com, str, kw, num) => {
      if (com) return `<i class="tok-com">${com}</i>`;
      if (str) return `<i class="tok-str">${str}</i>`;
      if (kw) return `<i class="tok-kw">${kw}</i>`;
      if (num) return `<i class="tok-num">${num}</i>`;
      return m;
    },
  );
}

export function Files({ incident, appliedFiles }) {
  const paths = Object.keys(incident.files.contents);
  const [open, setOpen] = useState(paths[0]);
  const [copied, setCopied] = useState(false);

  const content = appliedFiles[open] ?? incident.files.contents[open].code;
  const isEdited = appliedFiles[open] !== undefined && appliedFiles[open] !== incident.files.contents[open].code;
  const lines = content.split('\n');

  function copy() {
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="inc-view">
      <p className="inc-label">Files — read-only until the AI applies your change</p>
      <div className="inc-files">
        <div className="inc-filetree" role="list" aria-label="Files">
          {incident.files.tree.map((f) => (
            <button key={f.path} type="button" role="listitem"
              className={`inc-filetree__item${open === f.path ? ' is-on' : ''}`} onClick={() => setOpen(f.path)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="inc-fileview">
          <div className="inc-fileview__head">
            <span className="inc-fileview__path">{open}</span>
            {isEdited && <span className="inc-tag">your copy</span>}
            <button type="button" className="inc-copybtn" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <pre className="inc-code" tabIndex={0} aria-label={`Contents of ${open}`}>
            {lines.map((ln, i) => (
              <div key={i} className="inc-codeline">
                <span className="inc-codeline__no">{i + 1}</span>
                <span dangerouslySetInnerHTML={{ __html: hl(ln) || ' ' }} />
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
}
