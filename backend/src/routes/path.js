import { Router } from 'express';
import { resolveSession, updateAccount } from './auth.js';
import {
  TRACKS, pathView, stepById, stepPayload, testBankFor,
  passNeeded, testOutIds, markDone, TESTOUT_AREAS,
} from '../lib/thepath.js';
import { DIAG_BANK } from './onboarding.js';

// THE PATH — one router, six stages, 42 steps. Sequential: finish one, the
// next unlocks. No days, no deadlines. Grading is server-side; question
// banks never ship answers to the client.

const router = Router();

const bearer = (req) => {
  const header = req.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
};

function requireUser(req, res) {
  const session = resolveSession(bearer(req));
  if (!session) {
    res.status(401).json({ error: 'Not signed in.' });
    return null;
  }
  return session;
}

// Question banks assembled from the onboarding diagnostic bank. The skill
// check draws one question from each foundation area; the two foundation
// tests draw the full area banks.
function bankQuestions(stepId) {
  const bank = DIAG_BANK.cyber || {};
  if (stepId === 'skill-check') {
    return Object.entries(bank).map(([area, qs]) => ({ area, ...qs[0] }));
  }
  if (stepId === 'networking-test') {
    return (bank.networking || []).map((q) => ({ area: 'networking', ...q }));
  }
  if (stepId === 'foundations-test') {
    return [
      ...(bank.networking || []).map((q) => ({ area: 'networking', ...q })),
      ...(bank.linux || []).map((q) => ({ area: 'linux', ...q })),
    ];
  }
  return testBankFor(stepId);
}

// Is this step the student's current one? Strictly sequential — finish one,
// the next unlocks.
function isCurrent(account, stepId) {
  const view = pathView(account);
  return view.current?.id === stepId;
}

// GET / — the whole path for this student: stages, steps, locks, progress.
router.get('/', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const view = pathView(session.account);
  const trackName = view.track ? TRACKS[view.track]?.name : null;
  res.json({ ok: true, ...view, trackName });
});

// GET /step/:id — one step's page payload (never the answers).
router.get('/step/:id', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const payload = stepPayload(session.account, req.params.id);
  if (!payload) return res.status(404).json({ error: 'No such step.' });
  res.json({ ok: true, ...payload });
});

// GET /test/:id — the question bank for a test step, answers stripped.
router.get('/test/:id', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const step = stepById(req.params.id);
  if (!step || step.kind !== 'test') return res.status(404).json({ error: 'No such test.' });
  const questions = bankQuestions(step.id);
  if (!questions || questions.length === 0) {
    return res.status(409).json({ error: 'This test lands with the content pass — the step unlocks, the questions are coming.' });
  }
  res.json({
    ok: true,
    step: step.id,
    title: step.title,
    need: passNeeded(questions.length),
    questions: questions.map((q) => ({ q: q.q, options: q.options, area: q.area || null })),
  });
});

// POST /choose — step 5: pick the Stage-3 lane. Onboarding usually answers
// this first (the lane is derived and step 5 shows done) — choosing here
// confirms or changes it, any time. Changing re-scopes Stage 3 forward;
// completed steps stay completed.
router.post('/choose', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const track = String(req.body?.track || '');
  if (!TRACKS[track]) return res.status(400).json({ error: 'Pick Defender (SOC), Attacker (Pentest), or Cloud Security.' });
  updateAccount(session.email, (account) => {
    account.pathState = account.pathState || { done: [], tests: {} };
    account.pathState.track = track;
    markDone(account, 'choose-path');
    return account.pathState;
  });
  res.json({ ok: true, ...pathView(session.account) });
});

// POST /complete — lessons, labs, drills, projects, milestones. Tests grade
// themselves; setup actions have their own endpoints.
router.post('/complete', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const step = stepById(req.body?.stepId);
  if (!step) return res.status(404).json({ error: 'No such step.' });
  if (step.kind === 'test') return res.status(400).json({ error: 'Tests are graded, not marked — take the test.' });
  if (step.id === 'choose-path') return res.status(400).json({ error: 'Pick a path on the step page.' });
  if (!isCurrent(session.account, step.id)) {
    return res.status(409).json({ error: 'Finish the earlier steps first.' });
  }
  updateAccount(session.email, (account) => {
    markDone(account, step.id);
    return account.pathState;
  });
  res.json({ ok: true, ...pathView(session.account) });
});

// POST /test/:id — grade the picks. Pass marks the step done (the skill
// check also test-outs the strong areas' foundation steps); fail returns the
// short review — what was right — and the retry is immediate.
router.post('/test/:id', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const step = stepById(req.params.id);
  if (!step || step.kind !== 'test') return res.status(404).json({ error: 'No such test.' });
  if (!isCurrent(session.account, step.id)) {
    return res.status(409).json({ error: 'Finish the earlier steps first.' });
  }
  const bank = bankQuestions(step.id);
  if (!bank || bank.length === 0) {
    return res.status(409).json({ error: 'This test lands with the content pass — the questions are coming.' });
  }
  const picks = Array.isArray(req.body?.picks) ? req.body.picks.map((p) => Number(p)) : [];
  if (picks.length !== bank.length) return res.status(400).json({ error: `Answer all ${bank.length} questions.` });

  const need = passNeeded(bank.length);
  const review = bank.map((q, i) => ({
    q: q.q,
    picked: q.options[picks[i]] ?? null,
    correct: picks[i] === q.answer,
    correctOption: q.options[q.answer],
    why: q.why || null,
    area: q.area || null,
  }));
  const score = review.filter((r) => r.correct).length;
  const passed = score >= need;

  if (passed) {
    updateAccount(session.email, (account) => {
      markDone(account, step.id);
      account.pathState.tests = account.pathState.tests || {};
      account.pathState.tests[step.id] = { score, of: bank.length, passed: true, tries: ((account.pathState.tests?.[step.id]?.tries) || 0) + 1 };
      if (step.id === 'skill-check') {
        // Perfect areas skip their foundation steps — test out.
        const strong = new Set(review.filter((r) => r.correct && r.area).map((r) => r.area));
        account.pathState.testOut = Array.from(new Set([
          ...((account.pathState.testOut) || []),
          ...[...strong].flatMap((a) => testOutIds(a)),
        ]));
      }
      return account.pathState;
    });
    const view = pathView(session.account);
    return res.json({ ok: true, passed: true, score, of: bank.length, ...view });
  }

  updateAccount(session.email, (account) => {
    account.pathState = account.pathState || { done: [], tests: {} };
    account.pathState.tests = account.pathState.tests || {};
    account.pathState.tests[step.id] = { score, of: bank.length, passed: false, tries: ((account.pathState.tests?.[step.id]?.tries) || 0) + 1 };
    account.pathState.updatedAt = new Date().toISOString();
    return account.pathState;
  });
  res.json({ ok: true, passed: false, score, of: bank.length, need, review });
});

// POST /phish — step 2's quick win: spot the phishing mail. The lookalike
// domain shouting urgency is the phish; a wrong pick shows the tell, retry.
router.post('/phish', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (!isCurrent(session.account, 'spot-phish')) {
    return res.status(409).json({ error: 'Finish the earlier steps first.' });
  }
  const pick = String(req.body?.pick || '');
  if (pick !== 'a' && pick !== 'b') return res.status(400).json({ error: 'Pick one of the two mails.' });
  if (pick !== 'a') {
    return res.json({
      ok: true, correct: false,
      verdict: 'That one’s real — the other mail shouts urgency from a lookalike domain. Now you know the tell. Try again.',
    });
  }
  updateAccount(session.email, (account) => {
    markDone(account, 'spot-phish');
    return account.pathState;
  });
  res.json({
    ok: true, correct: true,
    verdict: 'Exactly — the lookalike domain and the urgency are the tells. That instinct is the job.',
    ...pathView(session.account),
  });
});

// POST /connect-thm — step 3: the TryHackMe username connect (self-reported
// for now; the verified upgrade is the Hack The Box token later).
router.post('/connect-thm', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (!isCurrent(session.account, 'connect-thm')) {
    return res.status(409).json({ error: 'Finish the earlier steps first.' });
  }
  // Accept a pasted profile link — tryhackme.com/p/<name> — or a bare name.
  const raw = String(req.body?.username || '').trim();
  const fromUrl = /tryhackme\.com\/(?:p\/|profile\/)?@?([a-zA-Z0-9_-]{3,20})/i.exec(raw);
  const username = fromUrl ? fromUrl[1] : raw;
  if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
    return res.status(400).json({ error: 'Paste your TryHackMe profile link (tryhackme.com/p/name) or type your username — 3–20 letters, numbers, - or _.' });
  }
  updateAccount(session.email, (account) => {
    account.pathState = account.pathState || { done: [], tests: {} };
    account.pathState.thm = username;
    markDone(account, 'connect-thm');
    return account.pathState;
  });
  res.json({ ok: true, thm: username, ...pathView(session.account) });
});

// GET /testout/:id — the area bank for a step you might already know.
// Unlike tests, test-out works on any not-done step: knowing it early is
// exactly what skips it.
router.get('/testout/:id', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const step = stepById(req.params.id);
  const area = step && TESTOUT_AREAS[step.id];
  if (!area) return res.status(404).json({ error: 'This step has no test-out.' });
  const questions = ((DIAG_BANK.cyber || {})[area] || []).map((q) => ({ q: q.q, options: q.options, area }));
  res.json({ ok: true, step: step.id, title: step.title, need: passNeeded(questions.length), questions });
});

// POST /testout/:id — grade it. Pass marks just this step done; fail shows
// the same short review as a test.
router.post('/testout/:id', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const step = stepById(req.params.id);
  const area = step && TESTOUT_AREAS[step.id];
  if (!area) return res.status(404).json({ error: 'This step has no test-out.' });
  const view = pathView(session.account);
  const viewStep = view.steps.find((s) => s.id === step.id);
  if (!viewStep || viewStep.done) return res.status(409).json({ error: 'That step is already done.' });
  const bank = ((DIAG_BANK.cyber || {})[area] || []);
  const picks = Array.isArray(req.body?.picks) ? req.body.picks.map((p) => Number(p)) : [];
  if (picks.length !== bank.length) return res.status(400).json({ error: `Answer all ${bank.length} questions.` });
  const need = passNeeded(bank.length);
  const review = bank.map((q, i) => ({
    q: q.q, picked: q.options[picks[i]] ?? null, correct: picks[i] === q.answer, correctOption: q.options[q.answer], why: q.why || null, area,
  }));
  const score = review.filter((r) => r.correct).length;
  if (score < need) {
    return res.json({ ok: true, passed: false, score, of: bank.length, need, review });
  }
  updateAccount(session.email, (account) => {
    markDone(account, step.id);
    account.pathState.tests = account.pathState.tests || {};
    account.pathState.tests[step.id] = { score, of: bank.length, passed: true, testedOut: true };
    return account.pathState;
  });
  res.json({ ok: true, passed: true, score, of: bank.length, ...pathView(session.account) });
});

// GET /recap — the coming-back line: where you left off, in one sentence.
router.get('/recap', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const view = pathView(session.account);
  res.json({
    ok: true,
    recap: view.recap,
    line: view.finished
      ? 'The path is complete — Stage 5 is done.'
      : `You're on Step ${view.current?.n} — ${view.current?.title}.${view.lastDone ? ` Last finished: ${view.lastDone}.` : ''}`,
    current: view.current,
  });
});

export default router;
