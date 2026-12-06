import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';

/* The right panel: the incident AI. Chat with a nightly message cap, and
   code answers become a before/after diff with an Apply button that writes
   the change into the student's copy of the files. */

function loadTranscript(email) {
  try {
    return JSON.parse(localStorage.getItem(`inc:chat:${email}`) || '[]');
  } catch {
    return [];
  }
}

function saveTranscript(email, messages) {
  try {
    localStorage.setItem(`inc:chat:${email}`, JSON.stringify(messages.slice(-60)));
  } catch {
    /* storage unavailable */
  }
}

export default function AiPanel({ email, appliedFiles, onApplied, locked, budget: initialBudget, onOffline, collapsed, onToggle }) {
  const [messages, setMessages] = useState(() => loadTranscript(email));
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null); // { message, canRetry }
  const [budget, setBudget] = useState(initialBudget);
  const [diff, setDiff] = useState(null); // { change, current }
  const [applyState, setApplyState] = useState(null); // { file, ok, message }
  const listRef = useRef(null);
  const retryRef = useRef('');

  useEffect(() => { setBudget(initialBudget); }, [initialBudget]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  function push(msg) {
    setMessages((m) => {
      const next = [...m, msg];
      saveTranscript(email, next);
      return next;
    });
  }

  async function send(text) {
    const message = (text ?? draft).trim();
    if (!message || busy || locked) return;
    if (budget.remaining <= 0) return;
    setDraft('');
    setErr(null);
    push({ role: 'me', text: message, at: Date.now() });
    retryRef.current = message;
    setBusy(true);
    try {
      const res = await apiFetch('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) });
      push({ role: 'ai', text: res.reply, changes: res.changes || [], at: Date.now() });
      setBudget(res.budget);
      onOffline(false);
    } catch (e) {
      const cap = e?.capReached;
      setErr({ message: e.message, canRetry: !cap });
      if (cap) setBudget((b) => ({ ...b, remaining: 0 }));
      onOffline(/reach the Quadly server/i.test(e.message));
    } finally {
      setBusy(false);
    }
  }

  // Apply = replace the FIRST exact occurrence of `before` in the student's
  // current copy. If the file drifted, say so instead of corrupting it.
  async function apply(change) {
    setApplyState(null);
    const current = appliedFiles[change.file];
    if (typeof current !== 'string') {
      setApplyState({ file: change.file, ok: false, message: 'That file isn’t in the incident.' });
      return;
    }
    if (!current.includes(change.before)) {
      setApplyState({ file: change.file, ok: false, message: 'This change no longer matches your file — it may already be applied or edited. Check the file and ask the AI again.' });
      return;
    }
    const content = current.replace(change.before, change.after);
    try {
      const res = await apiFetch('/incident/apply', { method: 'POST', body: JSON.stringify({ file: change.file, content }) });
      onApplied(res.appliedFiles);
      setApplyState({ file: change.file, ok: true, message: 'Applied — run checks to see how it lands.' });
      setDiff(null);
    } catch (e) {
      setApplyState({ file: change.file, ok: false, message: e.message });
      onOffline(/reach the Quadly server/i.test(e.message));
    }
  }

  const capped = budget.remaining <= 0;

  return (
    <aside className={`inc-ai${collapsed ? ' is-collapsed' : ''}`} aria-label="Incident AI">
      <div className="inc-ai__head">
        <h2 className="inc-ai__title">Incident AI</h2>
        <span className="inc-ai__meter" aria-label={`AI messages: ${budget.remaining} of ${budget.cap} left tonight`}>
          {budget.used} of {budget.cap} used
        </span>
        <button type="button" className="inc-ai__collapse" onClick={onToggle} aria-expanded={!collapsed}>
          {collapsed ? '‹' : '›'}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="inc-ai__list" ref={listRef}>
            {messages.length === 0 && (
              <div className="inc-ai__intro">
                <p>I can read everything you can — logs, deploys, files, the runbook. Tell me what you suspect and why.</p>
                <p className="inc-ai__hint">Try: “What shipped this morning?” or “Why is the same order charged twice?”</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`inc-ai__msg is-${m.role}`}>
                <p className="inc-ai__text">{m.text}</p>
                {(m.changes || []).map((c) => (
                  <div key={c.file + i} className="inc-change">
                    <span className="inc-change__file">{c.file}</span>
                    <button type="button" className="inc-btn inc-btn--ghost" onClick={() => setDiff({ change: c, current: appliedFiles[c.file] })}>
                      Preview change
                    </button>
                  </div>
                ))}
              </div>
            ))}
            {busy && (
              <div className="inc-ai__msg is-ai is-typing" aria-label="The AI is typing">
                <span className="inc-typing"><i /><i /><i /></span>
              </div>
            )}
          </div>

          {err && (
            <div className="inc-ai__err" role="alert">
              <p>{err.message}</p>
              {err.canRetry && (
                <button type="button" className="inc-btn inc-btn--ghost" onClick={() => send(retryRef.current)}>Retry</button>
              )}
            </div>
          )}

          <form
            className="inc-ai__inputrow"
            onSubmit={(e) => { e.preventDefault(); send(); }}
          >
            <input
              className="inc-input"
              placeholder={capped ? 'AI cap reached for tonight' : 'Ask the AI — or say what you suspect…'}
              aria-label="Message the incident AI"
              value={draft}
              disabled={busy || locked || capped}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="inc-btn inc-btn--accent" disabled={busy || locked || capped || !draft.trim()}>
              Send
            </button>
          </form>
          <p className="inc-ai__foot">
            {capped ? 'Cap reached — the AI is back tomorrow night.' : `${budget.remaining} of ${budget.cap} messages left tonight`}
          </p>
        </>
      )}

      {/* ---- the diff: before / after, then Apply ---- */}
      {diff && (
        <div className="inc-diffwrap" role="dialog" aria-modal="true" aria-label={`Preview change for ${diff.change.file}`}>
          <div className="inc-diff">
            <div className="inc-diff__head">
              <span className="inc-diff__file">{diff.change.file}</span>
              <button type="button" className="inc-copybtn" onClick={() => setDiff(null)} aria-label="Close diff">Close</button>
            </div>
            <div className="inc-diff__panes">
              <div className="inc-diff__pane is-before">
                <p className="inc-diff__label">Before</p>
                <pre>{diff.change.before}</pre>
              </div>
              <div className="inc-diff__pane is-after">
                <p className="inc-diff__label">After</p>
                <pre>{diff.change.after}</pre>
              </div>
            </div>
            {applyState && (
              <p className={`inc-applymsg ${applyState.ok ? 'is-ok' : 'is-bad'}`} role="status">{applyState.message}</p>
            )}
            <div className="inc-diff__actions">
              <button type="button" className="inc-btn inc-btn--ghost" onClick={() => setDiff(null)}>Cancel</button>
              <button type="button" className="inc-btn inc-btn--accent" onClick={() => apply(diff.change)}>Apply fix</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
