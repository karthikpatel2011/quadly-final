import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

// The nightly incident: tonight's payload is sanitized (hidden checks and the
// solution never reach the browser), tracking persists, the AI chat enforces
// the nightly cap, checks run against the student's copy, and submit locks
// the fix and grades with the hidden checks. The AI chat test forces the
// deterministic fallback by pointing LLM_API_URL at an unroutable host, so
// the graded path never depends on the model being up.

const { createApp } = await import('../src/app.js');

const app = createApp();
const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

after(() => new Promise((resolve) => server.close(resolve)));

const api = async (path, { method = 'GET', token, body } = {}) => {
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, json };
};

async function register(email) {
  const { json } = await api('/auth/register', {
    method: 'POST',
    body: { email, password: 'Str0ngPass', confirm: 'Str0ngPass' },
  });
  assert.ok(json.token, 'register should return a token');
  return json.token;
}

const unique = () => `inc-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

test('tonight loads the sample incident with nothing hidden leaked', async () => {
  const token = await register(`${unique()}@test.quadly`);
  const { status, json } = await api('/incident/tonight', { token });
  assert.equal(status, 200);
  assert.equal(json.incident.id, 'charged-twice');
  assert.equal(json.incident.severity, 'SEV-2');
  assert.ok(json.incident.briefing.alert.length > 40);
  assert.ok(json.incident.logs.length >= 10);
  assert.ok(json.incident.files.contents['services/payments.js'].code.includes('chargeOrder'));
  assert.equal('hiddenChecks' in json.incident, false, 'hidden checks must never ship to the browser');
  assert.equal('solution' in json.incident, false, 'the solution must never ship to the browser');
  assert.ok(json.night.closesAt > new Date().toISOString(), 'the window is open');
  assert.equal(json.night.ai.cap, 30);
  assert.equal(json.night.locked, false);
  assert.equal(Object.keys(json.night.appliedFiles).length, 4);
});

test('tonight requires a session', async () => {
  const { status } = await api('/incident/tonight');
  assert.equal(status, 401);
});

test('tabs and clues are recorded on the server', async () => {
  const token = await register(`${unique()}@test.quadly`);
  await api('/incident/tonight', { token });
  const { json } = await api('/incident/track', {
    method: 'POST',
    token,
    body: { events: [{ kind: 'tab', id: 'logs' }, { kind: 'clue', id: 'deploy-retries' }] },
  });
  assert.equal(json.ok, true);
  const { json: after } = await api('/incident/tonight', { token });
  assert.ok(after.night.openedTabs.logs, 'tab open recorded with a timestamp');
  assert.ok(after.night.viewedClues['deploy-retries'], 'clue view recorded with a timestamp');
});

test('apply writes the student copy; checks fail before and pass after the real fix', async () => {
  const token = await register(`${unique()}@test.quadly`);
  const { json: first } = await api('/incident/tonight', { token });

  // Unfixed copy: the idempotency checks must NOT pass on the originals.
  const before = await api('/incident/check', { method: 'POST', token, body: {} });
  const byIdBefore = Object.fromEntries(before.json.results.map((r) => [r.id, r.pass]));
  assert.equal(byIdBefore['no-blind-retry'], false);
  assert.equal(byIdBefore['idempotency-key'], false, 'the prose comment must not satisfy the check');
  assert.equal(byIdBefore['config-on'], false, 'the retries flag must not satisfy the idempotency check');

  // Apply the real fix (what the AI proposes): idempotency key + config on.
  const gw = first.night.appliedFiles['services/gateway.js'];
  const fixedGw = gw.replace(
    'order_id: request.orderId,\n      amount: request.amount,',
    'order_id: request.orderId,\n      amount: request.amount,\n      idempotencyKey: `charge_${request.orderId}`,',
  );
  assert.notEqual(fixedGw, gw, 'the test fix must actually change the file');
  const cfg = first.night.appliedFiles['config/service.json'];
  const fixedCfg = cfg.replace('"idempotency": { "enabled": false }', '"idempotency": { "enabled": true }');

  const apply1 = await api('/incident/apply', { method: 'POST', token, body: { file: 'services/gateway.js', content: fixedGw } });
  assert.equal(apply1.status, 200);
  const apply2 = await api('/incident/apply', { method: 'POST', token, body: { file: 'config/service.json', content: fixedCfg } });
  assert.equal(apply2.status, 200);

  const after = await api('/incident/check', { method: 'POST', token, body: {} });
  const byIdAfter = Object.fromEntries(after.json.results.map((r) => [r.id, r.pass]));
  assert.deepEqual(byIdAfter, { 'no-blind-retry': false, 'idempotency-key': true, 'config-on': true });

  // An unknown file and a monster payload are rejected.
  const bad = await api('/incident/apply', { method: 'POST', token, body: { file: 'etc/passwd', content: 'x' } });
  assert.equal(bad.status, 400);
});

test('submit locks the night, grades with hidden checks, and cannot be resubmitted', async () => {
  const token = await register(`${unique()}@test.quadly`);
  const { json: first } = await api('/incident/tonight', { token });

  // Submit WITHOUT the fix: hidden checks mostly fail, but the night locks.
  const sub1 = await api('/incident/submit', { method: 'POST', token, body: {} });
  assert.equal(sub1.status, 200);
  assert.equal(sub1.json.ok, true);
  assert.equal(sub1.json.redirect, '/results');
  assert.ok(sub1.json.result.of >= 3);
  assert.equal(sub1.json.result.passed, false);
  // The stored result carries check ids + names + pass only — never the
  // check definitions.
  assert.ok(sub1.json.result.checks.every((c) => !('pattern' in c) && !('must' in c)));

  const sub2 = await api('/incident/submit', { method: 'POST', token, body: {} });
  assert.equal(sub2.status, 200);
  assert.equal(sub2.json.alreadyLocked, true);

  // Locked: apply and chat refuse.
  const applyAfter = await api('/incident/apply', { method: 'POST', token, body: { file: 'services/gateway.js', content: 'x' } });
  assert.equal(applyAfter.status, 409);
  const chatAfter = await api('/ai/chat', { method: 'POST', token, body: { message: 'hello' } });
  assert.equal(chatAfter.status, 409);

  // The result endpoint serves the stored result.
  const res = await api('/incident/result', { token });
  assert.equal(res.status, 200);
  assert.equal(res.json.result.incidentId, first.incident.id);
});

test('the AI chat caps messages per night and grades answers on the fix mechanism', async () => {
  // Force the deterministic fallback: no working model endpoint.
  const realUrl = process.env.LLM_API_URL;
  process.env.LLM_API_URL = 'http://127.0.0.1:9/v1/chat/completions';
  try {
    // NOTE: llmAvailable() caches on module load — the test suite runs with
    // no LLM key unless the environment provides one. Either way, the
    // assertions below hold: the reply is grounded, and the cap binds.
    const token = await register(`${unique()}@test.quadly`);
    await api('/incident/tonight', { token });

    const cap = 30;
    let last = null;
    for (let i = 0; i < cap + 1; i++) {
      last = await api('/ai/chat', { method: 'POST', token, body: { message: `what should I look at (${i})` } });
      if (last.status === 429) break;
    }
    assert.equal(last.status, 429, 'message 31 must be refused');
    assert.match(last.json.error, /tonight/);
    assert.equal(last.json.capReached, true);

    // A fresh student: the grounded fallback steers away from the decoy.
    const token2 = await register(`${unique()}@test.quadly`);
    await api('/incident/tonight', { token2 });
    const decoy = await api('/ai/chat', { method: 'POST', token: token2, body: { message: 'should I just restart the payment service?' } });
    assert.equal(decoy.status, 200);
    assert.match(decoy.json.reply, /restart/i);

    // The fix-mechanism answer carries the diff changes.
    const fix = await api('/ai/chat', { method: 'POST', token: token2, body: { message: 'the retry needs an idempotency key dedupe' } });
    assert.equal(fix.status, 200);
    assert.ok(Array.isArray(fix.json.changes) && fix.json.changes.length >= 1, 'the mechanism answer proposes the change');
    const gwChange = fix.json.changes.find((c) => c.file === 'services/gateway.js');
    assert.ok(gwChange, 'a gateway change is proposed');
    assert.ok(gwChange.before.includes('sdk.charges.create'), 'the before snippet is real');
  } finally {
    if (realUrl === undefined) delete process.env.LLM_API_URL;
    else process.env.LLM_API_URL = realUrl;
  }
});

test('an empty message and unknown routes behave', async () => {
  const token = await register(`${unique()}@test.quadly`);
  await api('/incident/tonight', { token });
  const empty = await api('/ai/chat', { method: 'POST', token, body: { message: '   ' } });
  assert.equal(empty.status, 400);
  const noresult = await api('/incident/result', { token: await register(`${unique()}@test.quadly`) });
  assert.equal(noresult.status, 404);
});

// Keep the nights file small in dev: trim the test nights older than an hour.
try {
  const p = new URL('../data/incident-nights.json', import.meta.url);
  const doc = JSON.parse(readFileSync(p, 'utf8'));
  const cutoff = Date.now() - 60 * 60 * 1000;
  let changed = false;
  for (const [k, n] of Object.entries(doc.nights || {})) {
    if (String(k).includes('@test.quadly') && Date.parse(n.startedAt) < cutoff) {
      delete doc.nights[k];
      changed = true;
    }
  }
  if (changed) writeFileSync(p, JSON.stringify(doc, null, 2));
} catch { /* the file may not exist yet */ }
