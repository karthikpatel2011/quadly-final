import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './dashboard.css';
import './settings.css';

/* Settings — everything account-level in one place: change email, change
   password, theme, sign out, and delete the account (confirm by typing
   DELETE; the backend scrubs every store, and the app lands back on the
   landing page signed out). */

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('quadly:token') || ''}`,
});

const THEME_KEY = 'quadly:theme';

export default function SettingsPage() {
  const [email, setEmail] = useState('');
  const [emailForm, setEmailForm] = useState({ newEmail: '', password: '' });
  const [emailState, setEmailState] = useState('idle');
  const [emailMsg, setEmailMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwState, setPwState] = useState('idle');
  const [pwMsg, setPwMsg] = useState('');
  const [theme, setTheme] = useState(() => {
    try { return JSON.parse(localStorage.getItem(THEME_KEY)) || 'dark'; } catch { return 'dark'; }
  });
  const [confirmText, setConfirmText] = useState('');
  const [deleteState, setDeleteState] = useState('idle');
  const [deleteMsg, setDeleteMsg] = useState('');

  useEffect(() => { document.title = 'Quadly — Settings'; }, []);

  useEffect(() => {
    apiFetch('/auth/me', { headers: authHeaders() })
      .then((me) => setEmail(me.email || ''))
      .catch((err) => {
        if (/401|Not signed in/i.test(err.message)) window.location.assign('/join');
      });
  }, []);

  const changeEmail = async () => {
    setEmailState('saving');
    setEmailMsg('');
    try {
      const res = await apiFetch('/auth/account/email', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ newEmail: emailForm.newEmail.trim(), password: emailForm.password }),
      });
      try { localStorage.setItem('quadly:email', res.email); } catch { /* ignore */ }
      setEmail(res.email);
      setEmailState('saved');
      setEmailMsg(`Your email is now ${res.email}. Use it to log in next time.`);
      setEmailForm({ newEmail: '', password: '' });
    } catch (err) {
      setEmailState('error');
      setEmailMsg(err.message);
    }
  };

  const changePassword = async () => {
    setPwState('saving');
    setPwMsg('');
    try {
      await apiFetch('/auth/account/password', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(pwForm),
      });
      setPwForm({ currentPassword: '', newPassword: '' });
      setPwState('saved');
      setPwMsg('Password changed. You stay signed in on this device.');
      setTimeout(() => setPwState('idle'), 2200);
    } catch (err) {
      setPwState('error');
      setPwMsg(err.message);
    }
  };

  const pickTheme = (next) => {
    setTheme(next);
    try { localStorage.setItem(THEME_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    // The shell owns the live theme — ask it to apply the new pick.
    window.dispatchEvent(new CustomEvent('quadly:set-theme', { detail: next }));
  };

  const signOut = async () => {
    try { await apiFetch('/auth/logout', { method: 'POST', headers: authHeaders() }); } catch { /* already gone */ }
    try {
      localStorage.removeItem('quadly:token');
      localStorage.removeItem('quadly:email');
    } catch { /* ignore */ }
    window.location.assign('/');
  };

  const deleteAccount = async () => {
    if (confirmText.trim() !== 'DELETE') {
      setDeleteMsg('Type DELETE to confirm.');
      return;
    }
    setDeleteState('deleting');
    try {
      await apiFetch('/auth/account', {
        method: 'DELETE',
        headers: authHeaders(),
        body: JSON.stringify({ confirm: 'DELETE' }),
      });
      try {
        localStorage.removeItem('quadly:token');
        localStorage.removeItem('quadly:email');
      } catch { /* ignore */ }
      window.location.assign('/');
    } catch (err) {
      setDeleteState('idle');
      setDeleteMsg(err.message);
    }
  };

  return (
    <div className="st">

      <header className="st-head">
        <p className="st-kicker">Settings</p>
        <h2 className="st-title">Account &amp; preferences</h2>
      </header>

      {/* Account */}
      <section className="qd-card st-card" aria-label="Account">
        <div className="st-card__head">
          <h3 className="st-card__title">Account</h3>
          <span className="st-card__meta">{email || '—'}</span>
        </div>

        <p className="st-sub">Change email <span className="st-sub__opt">— your password confirms it, and all your data moves with you</span></p>
        <div className="st-grid2">
          <label className="st-field">
            <span className="st-label">New email</span>
            <input className="st-input" type="email" value={emailForm.newEmail} placeholder="you@example.com"
              onChange={(e) => setEmailForm((f) => ({ ...f, newEmail: e.target.value }))} />
          </label>
          <label className="st-field">
            <span className="st-label">Current password</span>
            <input className="st-input" type="password" value={emailForm.password} placeholder="Your password"
              onChange={(e) => setEmailForm((f) => ({ ...f, password: e.target.value }))} />
          </label>
        </div>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary"
            disabled={!emailForm.newEmail.trim() || !emailForm.password || emailState === 'saving'}
            onClick={changeEmail}>
            {emailState === 'saving' ? 'Changing…' : 'Change email'}
          </button>
          {emailMsg && <span className={`st-msg${emailState === 'error' ? ' is-err' : ' is-ok'}`}>{emailMsg}</span>}
        </div>

        <p className="st-sub">Change password <span className="st-sub__opt">— you stay signed in everywhere</span></p>
        <div className="st-grid2">
          <label className="st-field">
            <span className="st-label">Current password</span>
            <input className="st-input" type="password" value={pwForm.currentPassword} placeholder="Your current password"
              onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))} />
          </label>
          <label className="st-field">
            <span className="st-label">New password</span>
            <input className="st-input" type="password" value={pwForm.newPassword} placeholder="At least 6 characters"
              onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))} />
          </label>
        </div>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary"
            disabled={!pwForm.currentPassword || pwForm.newPassword.length < 6 || pwState === 'saving'}
            onClick={changePassword}>
            {pwState === 'saving' ? 'Changing…' : 'Change password'}
          </button>
          {pwMsg && <span className={`st-msg${pwState === 'error' ? ' is-err' : ' is-ok'}`}>{pwMsg}</span>}
        </div>
      </section>

      {/* Appearance */}
      <section className="qd-card st-card" aria-label="Appearance">
        <div className="st-card__head">
          <h3 className="st-card__title">Appearance</h3>
        </div>
        <p className="st-sub">Theme <span className="st-sub__opt">— applies everywhere, saved on this device</span></p>
        <div className="st-actions">
          <button type="button" className={`st-btn${theme === 'dark' ? ' is-on' : ''}`} onClick={() => pickTheme('dark')}>Dark</button>
          <button type="button" className={`st-btn${theme === 'light' ? ' is-on' : ''}`} onClick={() => pickTheme('light')}>Light</button>
        </div>
      </section>

      {/* Session */}
      <section className="qd-card st-card" aria-label="Session">
        <div className="st-card__head">
          <h3 className="st-card__title">Session</h3>
        </div>
        <div className="st-actions">
          <button type="button" className="st-btn" onClick={signOut}>Sign out</button>
          <span className="st-sub__opt">You’ll land back on the landing page.</span>
        </div>
      </section>

      {/* Danger zone */}
      <section className="st-card st-card--danger" aria-label="Delete account">
        <div className="st-card__head">
          <h3 className="st-card__title st-card__title--danger">Delete account</h3>
        </div>
        <p className="st-sub">This permanently deletes your account, plan, work record, squads, interviews — everything, everywhere.</p>
        <div className="st-grid2">
          <label className="st-field">
            <span className="st-label">Type DELETE to confirm</span>
            <input className="st-input" value={confirmText} placeholder="DELETE"
              onChange={(e) => setConfirmText(e.target.value)} />
          </label>
        </div>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--danger"
            disabled={confirmText.trim() !== 'DELETE' || deleteState === 'deleting'}
            onClick={deleteAccount}>
            {deleteState === 'deleting' ? 'Deleting…' : 'Delete my account'}
          </button>
          {deleteMsg && <span className={`st-msg${confirmText.trim() !== 'DELETE' || deleteState === 'error' ? ' is-err' : ''}`}>{deleteMsg}</span>}
        </div>
      </section>
    </div>
  );
}
