import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './dashboard.css';
import './profile.css';

/* Profile — Instagram-clean: the ID card up top, the picture, and a short
   list of editable facts (name, college, phone, email). Everything saves
   through the real endpoints: profile fields via PUT /onboarding, the email
   via PUT /auth/account/email (password-gated), the picture via
   POST /profile/avatar. Nothing here fakes a save. */

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('quadly:token') || ''}`,
});

const gotoRoute = (path) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
};

export default function ProfilePage() {
  const [phase, setPhase] = useState('loading');
  const [dash, setDash] = useState(null);
  const [home, setHome] = useState(null);
  const [job, setJob] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [form, setForm] = useState({ name: '', college: '', phone: '' });
  const [saveState, setSaveState] = useState('idle');
  const [saveMsg, setSaveMsg] = useState('');
  const [emailForm, setEmailForm] = useState({ newEmail: '', password: '' });
  const [emailState, setEmailState] = useState('idle');
  const [emailMsg, setEmailMsg] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState('');
  const fileRef = useRef(null);

  const load = useCallback(() => {
    setPhase('loading');
    const ctrl = new AbortController();
    Promise.all([
      apiFetch('/dashboard', { headers: authHeaders(), signal: ctrl.signal }),
      apiFetch('/home', { headers: authHeaders(), signal: ctrl.signal }).catch(() => null),
      apiFetch('/workspace/job', { headers: authHeaders(), signal: ctrl.signal }).catch(() => null),
    ])
      .then(async ([d, h, j]) => {
        setDash(d);
        setHome(h);
        setJob(j?.job ?? null);
        setForm({
          name: d.name || '',
          college: d.college || '',
          phone: d.phone && d.phone !== 'none' ? d.phone : '',
        });
        // The custom avatar is private (auth-gated) — display it via a blob
        // URL; without one the preset picture serves from /public.
        try {
          const a = await apiFetch('/profile/avatar', { headers: authHeaders(), signal: ctrl.signal });
          if (a?.custom) {
            const res = await fetch(a.custom, { headers: authHeaders(), signal: ctrl.signal });
            if (res.ok) setAvatarUrl(URL.createObjectURL(await res.blob()));
          } else {
            const n = String(d.avatar || '01').replace(/[^0-9]/g, '') || '01';
            setAvatarUrl(`/avatars/${n.padStart(2, '0')}.webp`);
          }
        } catch {
          const n = String(d.avatar || '01').replace(/[^0-9]/g, '') || '01';
          setAvatarUrl(`/avatars/${n.padStart(2, '0')}.webp`);
        }
        setPhase('ready');
      })
      .catch((err) => {
        if (/401|Not signed in/i.test(err.message)) { window.location.assign('/join'); return; }
        setPhase('error');
      });
    return ctrl;
  }, []);

  useEffect(() => {
    const ctrl = load();
    return () => ctrl.abort();
  }, [load]);

  useEffect(() => { document.title = 'Quadly — Profile'; }, []);

  const saveInfo = async () => {
    setSaveState('saving');
    setSaveMsg('');
    try {
      await apiFetch('/onboarding', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          name: form.name.trim(),
          college: form.college.trim(),
          phone: form.phone.trim(),
        }),
      });
      setSaveState('saved');
      setSaveMsg('Saved.');
      setTimeout(() => setSaveState('idle'), 1800);
    } catch (err) {
      setSaveState('error');
      setSaveMsg(err.message);
    }
  };

  const saveEmail = async () => {
    setEmailState('saving');
    setEmailMsg('');
    try {
      const res = await apiFetch('/auth/account/email', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          newEmail: emailForm.newEmail.trim(),
          password: emailForm.password,
        }),
      });
      try { localStorage.setItem('quadly:email', res.email); } catch { /* ignore */ }
      setEmailState('saved');
      setEmailMsg(`Your email is now ${res.email}. Use it to log in next time.`);
      setEmailForm({ newEmail: '', password: '' });
    } catch (err) {
      setEmailState('error');
      setEmailMsg(err.message);
    }
  };

  const uploadAvatar = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setAvatarMsg('Keep the picture under 2 MB.');
      return;
    }
    setAvatarBusy(true);
    setAvatarMsg('');
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      await apiFetch('/profile/avatar', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ dataUrl }),
      });
      const a = await apiFetch('/profile/avatar', { headers: authHeaders() });
      if (a?.custom) {
        const res = await fetch(a.custom, { headers: authHeaders() });
        if (res.ok) setAvatarUrl(URL.createObjectURL(await res.blob()));
      }
      setAvatarMsg('Picture updated.');
    } catch (err) {
      setAvatarMsg(err.message);
    } finally {
      setAvatarBusy(false);
    }
  };

  if (phase === 'loading') {
    return (
      <div className="pf">
        <div className="qd-card skeleton" style={{ height: 150, width: '100%', maxWidth: 480 }} />
        <div className="qd-card skeleton" style={{ height: 260, width: '100%', maxWidth: 560 }} />
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="pf">
        <div className="qd-card" role="alert">
          <h2 className="qd-h2">Profile didn’t load</h2>
          <p className="qd-muted">Check your connection and try again.</p>
          <button type="button" className="pf-btn pf-btn--primary" onClick={load}>Retry</button>
        </div>
      </div>
    );
  }

  const t = home?.today?.status === 'ok' ? home.today.data : null;
  const joined = t?.companyJoined === true;
  const firstName = (dash.name || 'You').split(' ')[0];
  const joinedOn = job?.joinedAt
    ? new Date(job.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '';

  return (
    <div className="pf">

      <header className="pf-head">
        <p className="pf-kicker">Profile</p>
        <h2 className="pf-title">{firstName}</h2>
      </header>

      {/* The ID card — the same white card the student took on day one. */}
      <section className="pf-idcard" aria-label="Your ID card">
        <div className="pf-idcard__photo">
          {avatarUrl && <img src={avatarUrl} alt="" />}
        </div>
        <div className="pf-idcard__body">
          {joined ? (
            <>
              <p className="pf-idcard__company">{job?.company}</p>
              <p className="pf-idcard__name">{dash.name || 'You'}</p>
              <p className="pf-idcard__role">{job?.role}</p>
              <p className="pf-idcard__meta">{job?.empId} · joined {joinedOn}</p>
            </>
          ) : (
            <>
              <p className="pf-idcard__company">Not hired yet</p>
              <p className="pf-idcard__name">{dash.name || 'You'}</p>
              <p className="pf-idcard__role">No company ID card yet</p>
              <p className="pf-idcard__meta">Join the company from Workspace to get one</p>
            </>
          )}
        </div>
        {joined && (
          <span className="pf-idcard__streak" title="Current streak">
            🔥 {t?.streak ?? 0}
          </span>
        )}
      </section>

      {/* Picture */}
      <section className="qd-card pf-card" aria-label="Your picture">
        <div className="pf-card__head">
          <h3 className="pf-card__title">Picture</h3>
        </div>
        <div className="pf-avatarrow">
          <div className="pf-avatarrow__photo">
            {avatarUrl && <img src={avatarUrl} alt="" />}
          </div>
          <div className="pf-avatarrow__actions">
            <input
              ref={fileRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp"
              hidden
              onChange={(e) => uploadAvatar(e.target.files?.[0])}
            />
            <button type="button" className="pf-btn" disabled={avatarBusy} onClick={() => fileRef.current?.click()}>
              {avatarBusy ? 'Uploading…' : 'Change picture'}
            </button>
            <p className="pf-avatarrow__note">PNG, JPG or WebP · under 2 MB · private to you</p>
            {avatarMsg && <p className={`pf-msg${avatarMsg.includes('updated') ? ' is-ok' : ' is-err'}`}>{avatarMsg}</p>}
          </div>
        </div>
      </section>

      {/* Personal info */}
      <section className="qd-card pf-card" aria-label="Personal info">
        <div className="pf-card__head">
          <h3 className="pf-card__title">Personal info</h3>
        </div>
        <div className="pf-fields">
          <label className="pf-field">
            <span className="pf-label">Name</span>
            <input className="pf-input" value={form.name} maxLength={60}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <label className="pf-field">
            <span className="pf-label">College</span>
            <input className="pf-input" value={form.college} maxLength={120} placeholder="Your college"
              onChange={(e) => setForm((f) => ({ ...f, college: e.target.value }))} />
          </label>
          <label className="pf-field">
            <span className="pf-label">Phone <span className="pf-label__opt">— for the WhatsApp nudge</span></span>
            <input className="pf-input" value={form.phone} maxLength={16} placeholder="+91…"
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </label>
        </div>
        <div className="pf-actions">
          <button type="button" className="pf-btn pf-btn--primary" disabled={!form.name.trim() || saveState === 'saving'} onClick={saveInfo}>
            {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved ✓' : 'Save changes'}
          </button>
          {saveMsg && <span className={`pf-msg${saveState === 'error' ? ' is-err' : ' is-ok'}`}>{saveMsg}</span>}
        </div>
      </section>

      {/* Email */}
      <section className="qd-card pf-card" aria-label="Email">
        <div className="pf-card__head">
          <h3 className="pf-card__title">Email</h3>
        </div>
        <p className="pf-email">{dash.email}</p>
        <div className="pf-emailchange">
          <label className="pf-field">
            <span className="pf-label">New email</span>
            <input className="pf-input" type="email" value={emailForm.newEmail} placeholder="you@example.com"
              onChange={(e) => setEmailForm((f) => ({ ...f, newEmail: e.target.value }))} />
          </label>
          <label className="pf-field">
            <span className="pf-label">Confirm with your password</span>
            <input className="pf-input" type="password" value={emailForm.password} placeholder="Your password"
              onChange={(e) => setEmailForm((f) => ({ ...f, password: e.target.value }))} />
          </label>
        </div>
        <div className="pf-actions">
          <button type="button" className="pf-btn pf-btn--primary"
            disabled={!emailForm.newEmail.trim() || !emailForm.password || emailState === 'saving'}
            onClick={saveEmail}>
            {emailState === 'saving' ? 'Changing…' : 'Change email'}
          </button>
          {emailMsg && <span className={`pf-msg${emailState === 'error' ? ' is-err' : ' is-ok'}`}>{emailMsg}</span>}
        </div>
        <p className="pf-note">Password, theme and account deletion live in Settings.</p>
        <button type="button" className="pf-btn" onClick={() => gotoRoute('/app/settings')}>Open Settings</button>
      </section>
    </div>
  );
}
