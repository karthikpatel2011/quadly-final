// Settings endpoints: the email change (password-gated, moves every store
// row, session survives) and the password change. Runs against the real app
// with real stores; registers its own students and cleans nothing up (the
// deletion test in full-product covers scrubbing).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const app = createApp();
const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

after(async () => new Promise((r) => server.close(r)));

const api = async (path, { method = 'GET', token, body } = {}) => {
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, json };
};

test('settings: email change is password-gated, moves the account, keeps the session', async () => {
  const email = `set-a-${Date.now()}@t.dev`;
  const newEmail = `set-b-${Date.now()}@t.dev`;
  const reg = await api('/auth/register', { method: 'POST', body: { email, password: 'secret1', confirm: 'secret1' } });
  const tok = reg.json.token;

  // Wrong password: refused, nothing moved.
  const wrong = await api('/auth/account/email', { method: 'PUT', token: tok, body: { newEmail, password: 'nope' } });
  assert.equal(wrong.status, 403, 'wrong password refuses the change');

  // Taken email: refused.
  const other = await api('/auth/register', { method: 'POST', body: { email: `taken-${Date.now()}@t.dev`, password: 'secret1', confirm: 'secret1' } });
  const taken = await api('/auth/account/email', { method: 'PUT', token: tok, body: { newEmail: other.json.email, password: 'secret1' } });
  assert.equal(taken.status, 409, 'an already-registered email is refused');

  // Right password: the account moves, the same token stays signed in, the
  // old email stops existing, the new one logs in.
  const changed = await api('/auth/account/email', { method: 'PUT', token: tok, body: { newEmail, password: 'secret1' } });
  assert.equal(changed.status, 200);
  assert.equal(changed.json.email, newEmail);

  const me = await api('/auth/me', { token: tok });
  assert.equal(me.json.email, newEmail, 'the session survives the key move');

  const oldLogin = await api('/auth/login', { method: 'POST', body: { email, password: 'secret1' } });
  assert.equal(oldLogin.status, 401, 'the old email no longer logs in');

  const newLogin = await api('/auth/login', { method: 'POST', body: { email: newEmail, password: 'secret1' } });
  assert.equal(newLogin.status, 200, 'the new email logs in');
});

test('settings: password change requires the current password and rehashes', async () => {
  const email = `set-pw-${Date.now()}@t.dev`;
  const reg = await api('/auth/register', { method: 'POST', body: { email, password: 'secret1', confirm: 'secret1' } });
  const tok = reg.json.token;

  const wrong = await api('/auth/account/password', { method: 'PUT', token: tok, body: { currentPassword: 'nope', newPassword: 'secret2' } });
  assert.equal(wrong.status, 403, 'wrong current password refuses');

  const tooShort = await api('/auth/account/password', { method: 'PUT', token: tok, body: { currentPassword: 'secret1', newPassword: 'abc' } });
  assert.equal(tooShort.status, 400, 'a short new password is refused');

  const ok = await api('/auth/account/password', { method: 'PUT', token: tok, body: { currentPassword: 'secret1', newPassword: 'secret2' } });
  assert.equal(ok.status, 200);

  const oldPw = await api('/auth/login', { method: 'POST', body: { email, password: 'secret1' } });
  assert.equal(oldPw.status, 401, 'the old password stops working');
  const newPw = await api('/auth/login', { method: 'POST', body: { email, password: 'secret2' } });
  assert.equal(newPw.status, 200, 'the new password logs in');

  const me = await api('/auth/me', { token: tok });
  assert.equal(me.json.email, email, 'existing sessions stay valid after the change');
});
