import { useState } from 'react';
import './CommitGuide.css';

/* CommitGuide — the "I don't know Git" helper on commit tickets. One toggle
   opens the exact commands, in order, with a copy button. No jargon before
   it is needed; the manager answers everything this doesn't. */

const STEPS = [
  { cmd: 'cd ops-console', why: 'go into the repo folder you cloned' },
  { cmd: 'git status', why: 'see what changed — README.md should show in red' },
  { cmd: 'git add README.md', why: 'tell Git this file is part of the commit' },
  { cmd: 'git commit -m "Fix a line in the README"', why: 'seal the change with a one-line message' },
  { cmd: 'git log -1', why: 'see your commit sitting on top of the history' },
];

export default function CommitGuide() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAll = () => {
    navigator.clipboard?.writeText(STEPS.map((s) => s.cmd).join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }).catch(() => { /* clipboard blocked — the commands are selectable */ });
  };

  return (
    <div className="cg">
      <button type="button" className="cg__toggle" onClick={() => setOpen(!open)}>
        {open ? 'Hide the steps' : "I don't know Git — show me how"}
      </button>
      {open && (
        <div className="cg__body">
          <ol className="cg__steps">
            {STEPS.map((s, i) => (
              <li key={s.cmd} className="cg__step">
                <span className="cg__num">{i + 1}</span>
                <code className="cg__cmd">{s.cmd}</code>
                <span className="cg__why">{s.why}</span>
              </li>
            ))}
          </ol>
          <div className="cg__foot">
            <button type="button" className="cg__copy" onClick={copyAll}>
              {copied ? 'Copied ✓' : 'Copy all commands'}
            </button>
            <span className="cg__hint">git log -1 prints the hash — paste it on the ticket to raise. Stuck? Ask the manager: “I don’t know Git”.</span>
          </div>
        </div>
      )}
    </div>
  );
}
