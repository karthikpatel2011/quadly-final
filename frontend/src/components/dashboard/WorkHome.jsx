import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import CommitGuide from './CommitGuide.jsx';
import './workhome.css';

/* WorkHome — the home screen once the first day is fully done. The whole
   page is the job: the day counter on the left, the AI manager on the side,
   today's tickets on the right. Tickets are the student's real plan tasks;
   raising one marks the actual mission done. The manager is rate-limited
   and answers work questions only. */

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('quadly:token') || ''}`,
});

// Tickets that leave evidence ask for it before they raise: commit work
// wants the hash git log -1 prints.
const HASH_RE = /^[a-f0-9]{7,40}$/i;
const wantsProof = (title) => /commit|git log/i.test(String(title || ''));

export default function WorkHome() {
  const [data, setData] = useState(null);
  const [phase, setPhase] = useState('loading'); // loading | ready | error
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [proofs, setProofs] = useState({}); // taskId -> pasted hash

  const load = useCallback(() => {
    // v1: the job data comes from the platform core — today's plan missions
    // are the work tickets, the plan day is the workday, the mentor is the
    // manager. The old /workspace/manager backend returns at launch.
    apiFetch('/dashboard', { headers: authHeaders() })
      .then((res) => {
        const missions = res.missions || [];
        setData({
          manager: { name: 'Maya — your team lead' },
          chat: res.chat || [],
          tickets: missions,
          progress: {
            dayNumber: res.plan?.dayNumber || 1,
            totalDays: res.plan?.totalDays || 90,
            endsAt: res.plan?.endsAt || '',
            todayTasks: missions,
          },
          sofar: { done: res.totalDone || 0, total: (res.plan?.thisWeek?.total ?? missions.length) },
          nextTheme: res.plan?.theme || '',
          day: res.plan?.dayNumber || 1,
        });
        setPhase('ready');
      })
      .catch((err) => {
        if (/401|Not signed in/i.test(err.message)) { window.location.assign('/join'); return; }
        setPhase('error');
      });
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { document.title = 'Quadly — Your work'; }, []);

  const raise = async (id) => {
    if (busy) return;
    setBusy(true);
    setNote('');
    try {
      await apiFetch(`/dashboard/missions/${encodeURIComponent(id)}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ proof: String(proofs[id] || '').trim() }),
      });
      load(); // the counter and the ticket flip with the real refetch
    } catch (err) {
      setNote(err.message || 'Could not raise the ticket — try again.');
    }
    setBusy(false);
  };

  const ask = async () => {
    const q = question.trim();
    if (busy || !q) return;
    setBusy(true);
    setNote('');
    try {
      const res = await apiFetch('/dashboard/ask', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ question: q }),
      });
      setData((d) => (d ? { ...d, chat: res.chat, asksLeft: res.asksLeft } : d));
      setQuestion('');
    } catch (err) {
      setNote(err.message || 'The manager didn’t answer — try again.');
    }
    setBusy(false);
  };

  if (phase === 'error') {
    return (
      <main className="qw">
        <div className="qw-card qw__err" role="alert">
          <h2 className="qw__errtitle">Your work didn’t load</h2>
          <p className="qw__errsub">Check your connection and try again.</p>
          <button type="button" className="qw-cta" onClick={load}>Retry</button>
        </div>
      </main>
    );
  }

  const p = data?.progress;
  const identity = data?.identity;
  const raised = p?.raisedToday ?? 0;
  const total = p?.tasksToday ?? 0;
  const pct = p && p.totalDays ? Math.min(100, Math.round(((p.dayNumber || 1) / p.totalDays) * 100)) : 0;

  return (
    <main className="qw">
      <header className="qw__top">
        <div className="qw__id">
          <span className="qw__company">{identity?.company || 'Setu Freight'}</span>
          <span className="qw__meta">
            {identity ? `${identity.role} · ${identity.empId}` : 'loading…'}
          </span>
        </div>
        <span className="qw__repo">{identity?.repoName || ''}</span>
      </header>

      <div className="qw__grid">
        {/* Day counter */}
        <section className="qw-card qw-counter" aria-label="Day counter">
          <p className="qw-counter__eyebrow">Your run</p>
          <p className="qw-counter__day"><b>Day {p?.dayNumber ?? '—'}</b></p>
          <p className="qw-counter__of">of {p?.totalDays ?? '—'}</p>
          <div className="qw-counter__bar" aria-hidden="true">
            <div className="qw-counter__fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="qw-counter__raised">
            {raised}/{total} raised today
          </p>
          <p className="qw-counter__note">
            {raised >= total && total > 0
              ? 'Clean day — the streak keeps itself.'
              : 'Finish the work, raise the ticket. That is the job.'}
          </p>
          {data?.sofar && (
            <p className="qw-counter__sofar">
              <b>{data.sofar.done}</b> of {data.sofar.total} tasks raised across the plan
            </p>
          )}
        </section>

        {/* The week: verified tasks per day, real counts only. */}
        <section className="qw-card qw-weekmini" aria-label="This week at work">
          <p className="qw-weekmini__title">This week</p>
          <div className="qw-weekmini__bars">
            {(data?.week || []).map((d) => {
              const lbl = new Date(`${d.date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
              const isToday = d.date === new Date().toISOString().slice(0, 10);
              return (
                <div key={d.date} className={`qw-weekmini__col${isToday ? ' is-today' : ''}`}>
                  <span className={`qw-weekmini__bar${d.n ? ' is-done' : ''}`} style={{ height: `${Math.min(30, 6 + d.n * 8)}px` }} />
                  <span className="qw-weekmini__lbl">{lbl}</span>
                </div>
              );
            })}
          </div>
          {data?.nextTheme && <p className="qw-weekmini__next">Next: {data.nextTheme}</p>}
        </section>

        {/* The AI manager */}
        <section className="qw-card qw-manager" aria-label="Your manager">
          <div className="qw-manager__head">
            <span className="qw-manager__avatar" aria-hidden="true">
              {(data?.manager?.name || 'PN').split(' ').map((w) => w[0]).join('').slice(0, 2)}
            </span>
            <div className="qw-manager__who">
              <b>{data?.manager?.name || 'Manager'}</b>
              <span>{data?.manager?.title || 'Engineering Manager'} · work questions only</span>
            </div>
            <span className="qw-manager__left">{data?.asksLeft ?? '—'} answers left today</span>
          </div>

          <div className="qw-manager__chat" aria-live="polite">
            {(data?.chat || []).length === 0 ? (
              <p className="qw-manager__empty">
                Ask about your tickets, the repo, Git, VS Code — anything about the job.
                If you don’t know how to do something, say so; that is what she is for.
              </p>
            ) : data.chat.map((m, i) => (
              <p key={`${m.at}-${i}`} className={`qw-bubble is-${m.role}`}>
                <span className="qw-bubble__who">
                  {m.role !== 'user' ? data.manager.name : 'You'}
                </span>
                {m.text}
              </p>
            ))}
          </div>

          {note ? <p className="qw-manager__note" role="alert">{note}</p> : null}

          <div className="qw-manager__inputrow">
            <input
              className="qw-manager__input"
              placeholder="Ask the manager — work stuff"
              value={question}
              maxLength={300}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } }}
            />
            <button type="button" className="qw-cta" disabled={busy || !question.trim()} onClick={ask}>
              {busy ? '…' : 'Send'}
            </button>
          </div>
        </section>

        {/* Today's tickets */}
        <section className="qw-card qw-tickets" aria-label="Work tickets">
          <h3 className="qw-tickets__title">Today’s tickets</h3>
          {!p || p.todayTasks.length === 0 ? (
            <p className="qw-tickets__empty">
              No tickets on the desk right now — the manager writes them with the
              morning message.
            </p>
          ) : p.todayTasks.map((t) => (
            <article key={t.id} className={`qw-ticket${t.done ? ' is-raised' : ''}`}>
              <div className="qw-ticket__top">
                <span className="qw-ticket__tag">{t.title.match(/commit/i) ? 'commit' : 'work'}</span>
                <span className="qw-ticket__mins">{t.minutes || 15} min</span>
              </div>
              <h4 className="qw-ticket__title">{t.title}</h4>
              {t.detail ? <p className="qw-ticket__detail">{t.detail}</p> : null}
              {t.done ? (
                <p className="qw-ticket__done">Raised ✓ — the day is banked.</p>
              ) : (
                <>
                  {wantsProof(t.title) && (
                    <input
                      className="qw-ticket__proof"
                      placeholder="Paste the hash from git log -1"
                      value={proofs[t.id] || ''}
                      maxLength={40}
                      onChange={(e) => setProofs((pr) => ({ ...pr, [t.id]: e.target.value }))}
                    />
                  )}
                  <button
                    type="button"
                    className="qw-ticket__raise"
                    disabled={busy || (wantsProof(t.title) && !HASH_RE.test(String(proofs[t.id] || '').trim()))}
                    onClick={() => raise(t.id)}
                  >
                    {busy ? 'Raising…' : 'Raise with proof'}
                  </button>
                  {wantsProof(t.title) && <CommitGuide />}
                </>
              )}
            </article>
          ))}

          {data?.weekTickets?.length > 0 && (
            <div className="qw-week__tickets">
              <p className="qw-week__title">This week’s tickets</p>
              {data.weekTickets.map((d) => (
                <div key={d.date} className="qw-week__day">
                  <p className="qw-week__daylabel">
                    {d.label} <span>· Day {d.day}</span>
                  </p>
                  {d.tasks.map((t) => (
                    <p key={t.id} className={`qw-week__task${t.done ? ' is-done' : ''}`}>
                      {t.title}
                      <span className="qw-week__mins">{t.minutes || 15}m</span>
                    </p>
                  ))}
                </div>
              ))}
            </div>
          )}

          <div className="qw-repo">
            <p className="qw-repo__title">Company repo</p>
            <code className="qw-repo__url">{identity?.repo}</code>
            <p className="qw-repo__hint">git log -1 prints your latest proof — paste it on the ticket.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
