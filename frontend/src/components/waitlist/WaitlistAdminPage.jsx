import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import './waitlist.css';

// The secret waitlist admin. Open at /quadly-admin, unlock with
// WAITLIST_ADMIN_PASSWORD from backend/.env. Every request re-sends the
// password as a header — nothing is stored server-side.
export default function WaitlistAdminPage() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);

  async function loadList(pass) {
    const result = await apiFetch('/waitlist/admin/entries', {
      headers: { 'x-admin-password': pass },
    });
    setData(result);
  }

  useEffect(() => {
    if (authed && password) loadList(password).catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  async function unlock(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await apiFetch('/waitlist/admin/login', {
        method: 'POST',
        headers: { 'x-admin-password': password },
      });
      setAuthed(true);
      await loadList(password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function exportCsv() {
    try {
      const res = await fetch('/api/waitlist/admin/export.csv', {
        headers: { 'x-admin-password': password },
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quadly-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!authed) {
    return (
      <main className="wl-page">
        <div className="wl-admin">
          <form className="wl-gate" onSubmit={unlock}>
            <p>Waitlist admin — enter the password from <code>backend/.env</code>.</p>
            <div className="wl-field">
              <label htmlFor="wl-adminpw">Password</label>
              <input
                id="wl-adminpw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
            {error && <div className="wl-error">{error}</div>}
            <button className="wl-submit" type="submit" disabled={busy || !password}>
              {busy ? 'Checking…' : 'Unlock'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const entries = data?.entries || [];
  return (
    <main className="wl-page">
      <div className="wl-admin">
        <h1>Waitlist admin</h1>

        <div className="wl-stats">
          <div className="wl-stat">
            <b>{data?.count ?? '…'}</b>
            <span>total signups</span>
          </div>
          <div className="wl-stat">
            <b>{data?.referrals ?? 0}</b>
            <span>referrals driven</span>
          </div>
        </div>

        <div className="wl-adminbar">
          <button type="button" onClick={() => setAuthed(false)}>
            Lock
          </button>
          <button type="button" className="wl-export" onClick={exportCsv}>
            Export CSV
          </button>
        </div>
        {error && <div className="wl-error">{error}</div>}

        <div className="wl-tablewrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Pos</th>
                <th>Name</th>
                <th>Email</th>
                <th>College</th>
                <th>Year</th>
                <th>Branch</th>
                <th>Interest</th>
                <th>Ref code</th>
                <th>Referred by</th>
                <th>Refs</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.joinNumber}>
                  <td>{e.joinNumber}</td>
                  <td>{e.position}</td>
                  <td>{e.name}</td>
                  <td>{e.email}</td>
                  <td>{e.college}</td>
                  <td>{e.gradYear}</td>
                  <td>{e.branch}</td>
                  <td>{e.interest}</td>
                  <td className="wl-mono">{e.referralCode}</td>
                  <td className="wl-mono">{e.referredBy || '—'}</td>
                  <td>{e.referrals || 0}</td>
                  <td>{String(e.createdAt || '').slice(0, 10)}</td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={12}>No signups yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
