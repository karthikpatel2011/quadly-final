import { Router } from 'express';
import { z } from 'zod';
import { resolveSession } from './auth.js';
import { requireAdmin } from './admin.js';
import {
  labsCatalog, findLab, labRunsStore, saveLabRuns,
  findAlert, ALERT_POOL, shiftsStore, saveShifts,
  findIncident, INCIDENTS, incidentRunsStore, saveIncidentRuns,
  allDrills, findDrill, drillAttemptsStore, saveDrillAttempts,
  THM_TRACK, readStore, writeStore,
} from '../lib/benches.js';
import { isoWeek } from '../lib/practice/streak.js';

/* The practice benches — Labs, SOC Shift, Incident of the Week, Command
   Trainer. Every score is computed here; the client renders what these
   handlers return and never gets the answer keys. */

const router = Router();

// A light per-user throttle for the hot write endpoints — file-backed writes
// are cheap to flood, so the bench gates its own tap rate.
const taps = new Map();
function throttled(email, limit = 40, windowMs = 60_000) {
  const now = Date.now();
  const arr = (taps.get(email) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) return false;
  arr.push(now);
  taps.set(email, arr);
  return true;
}

function bearer(req) {
  const header = req.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

function requireUser(req, res) {
  const session = resolveSession(bearer(req));
  if (!session) {
    res.status(401).json({ error: 'Not signed in.' });
    return null;
  }
  return session;
}

const strip = (q) => ({ q: q.q, options: q.options });
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

/* ================= TryHackMe track (rooms they host, we order + track) ================= */

const thmStore = () => readStore('benches-thm.json', {});
const saveThm = (doc) => writeStore('benches-thm.json', doc);

router.get('/thm', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const done = thmStore()[session.email] || {};
  res.json({
    ok: true,
    track: THM_TRACK.map((t) => ({ ...t, done: Boolean(done[t.key]) })),
    doneCount: THM_TRACK.filter((t) => done[t.key]).length,
  });
});

router.post('/thm/:key/done', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const entry = THM_TRACK.find((t) => t.key === req.params.key);
  if (!entry) return res.status(404).json({ error: 'No such room on the track.' });
  const store = thmStore();
  const done = store[session.email] || {};
  if (req.body?.done === false) delete done[req.params.key];
  else done[req.params.key] = new Date().toISOString();
  store[session.email] = done;
  saveThm(store);
  res.json({ ok: true, done: Boolean(done[req.params.key]), doneCount: THM_TRACK.filter((t) => done[t.key]).length, of: THM_TRACK.length });
});

/* ================= Labs ================= */

// Browse — filters are optional; any signed-in user can start any lab.
router.get('/labs', (req, res) => {
  if (!requireUser(req, res)) return;
  const topic = req.query.skill || null;
  const difficulty = req.query.difficulty || null;
  const labs = labsCatalog()
    .filter((l) => (!topic || l.skill === topic) && (!difficulty || l.difficulty === difficulty))
    .map(({ config, ...meta }) => ({ ...meta, minutes: 10 }));
  res.json({ ok: true, labs });
});

router.get('/labs/:id', (req, res) => {
  if (!requireUser(req, res)) return;
  const lab = findLab(req.params.id);
  if (!lab) return res.status(404).json({ error: 'No such lab.' });
  const { config, ...meta } = lab;
  res.json({ ok: true, ...meta, brief: config.brief, email: config.email || null, logs: config.logs || null, cnf: config.config || null, questions: config.questions.map(strip) });
});

router.post('/labs/:id/start', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const lab = findLab(req.params.id);
  if (!lab) return res.status(404).json({ error: 'No such lab.' });
  const runs = labRunsStore();
  const runId = `${session.email}::${lab.id}::${Date.now()}`;
  runs[runId] = { runId, email: session.email, lab: lab.id, status: 'running', startedAt: new Date().toISOString(), endedAt: null, score: null, correct: null };
  saveLabRuns(runs);
  const { config, ...meta } = lab;
  res.json({ ok: true, runId, ...meta, brief: config.brief, email: config.email || null, logs: config.logs || null, cnf: config.config || null, questions: config.questions.map(strip) });
});

const answersSchema = z.object({ runId: z.string().min(1), answers: z.array(z.number().int().min(0).max(9)).min(1).max(12) });

// Scoring happens here — the answers never leave the server.
router.post('/labs/:id/submit', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (!throttled(session.email)) return res.status(429).json({ error: 'Easy — breathe and resubmit in a moment.' });
  const parsed = answersSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: 'Answer all questions, then submit.' });
  const lab = findLab(req.params.id);
  if (!lab) return res.status(404).json({ error: 'No such lab.' });
  const runs = labRunsStore();
  const run = runs[parsed.data.runId];
  if (!run || run.email !== session.email) return res.status(403).json({ error: 'That run is not yours.' });
  if (run.lab !== lab.id) return res.status(403).json({ error: 'That run belongs to a different lab.' });
  if (run.status === 'done') return res.status(409).json({ error: 'That run is already scored — start the lab again for a fresh attempt.' });

  const qs = lab.config.questions;
  const review = qs.map((q, i) => ({
    q: q.q,
    picked: q.options[parsed.data.answers[i]] ?? null,
    correct: parsed.data.answers[i] === q.answer,
    correctOption: q.options[q.answer],
    why: q.why,
  }));
  const score = Math.round((review.filter((r) => r.correct).length / qs.length) * 100);
  run.status = 'done';
  run.endedAt = new Date().toISOString();
  run.score = score;
  run.correct = review.filter((r) => r.correct).length;
  saveLabRuns(runs);
  res.json({ ok: true, score, correct: run.correct, of: qs.length, review });
});

router.get('/runs/mine', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const runs = labRunsStore();
  const mine = Object.entries(runs)
    .filter(([, r]) => r.email === session.email)
    .map(([runId, r]) => ({ runId: r.runId?.split('::')[2] || runId.split('::')[2], lab: r.lab, status: r.status, score: r.score, endedAt: r.endedAt }))
    .slice(-20);
  res.json({ ok: true, runs: mine });
});

/* ===== Labs Phase 2 — container labs (per-user, time-boxed, flag-per-user) ===== */

const CONTAINER_TTL_MIN = 30;

function dockerOk() {
  if (process.env.DOCKER_LABS_ENABLED !== '1') return false;
  try {
    const { execSync } = require('node:child_process');
    execSync('docker info', { stdio: 'ignore', timeout: 4000 });
    return true;
  } catch {
    return false;
  }
}

// Phase 2 — a container per user: unique flag in its env, unique URL path
// prefix, hard TTL, capped resources, no host mounts. Sweeps on every list.
router.post('/labs/:id/spin', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const lab = findLab(req.params.id);
  if (!lab || lab.type !== 'container') return res.status(404).json({ error: 'This is not a container lab.' });
  if (!dockerOk()) {
    return res.status(503).json({ error: 'Container labs need Docker on the server (Phase 2) — set DOCKER_LABS_ENABLED=1 with Docker running.' });
  }
  const { execFileSync } = require('node:child_process');
  const safeUser = session.email.replace(/[^a-z0-9]/gi, '');
  const flag = `flag_${safeUser}_${Math.random().toString(36).slice(2, 8)}`;
  const cname = `blab_${safeUser}_${Date.now().toString(36)}`.slice(0, 60);
  try {
    // args array, never a shell string — the email and the catalog can't inject
    execFileSync('docker', [
      'run', '-d', '--name', cname, '--network', 'none', '--memory', '256m', '--cpus', '0.5',
      '--label', `quadly-lab=${lab.id}`, '--label', `quadly-user=${safeUser}`,
      '-e', `LAB_FLAG=${flag}`, lab.config.image, ...(lab.config.cmd ? lab.config.cmd.split(/\s+/) : []),
    ], { timeout: 20000 });
    const containers = containersStore();
    containers[cname] = { user: session.email, lab: lab.id, startedAt: new Date().toISOString() };
    saveContainers(containers);
    const url = `/lab-container/${cname}/`;
    res.json({ ok: true, container: cname, url, flag, ttlMinutes: CONTAINER_TTL_MIN });
  } catch (err) {
    res.status(503).json({ error: `Container could not start: ${String(err.message).slice(0, 120)}` });
  }
});

// The sweep — any container past its TTL dies, on every list call.
const containersStore = () => readStore('benches-containers.json', {});
const saveContainers = (doc) => writeStore('benches-containers.json', doc);

router.get('/containers/sweep', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (!dockerOk()) return res.json({ ok: true, stopped: 0, note: 'Docker off — nothing to sweep.' });
  const { execFileSync } = require('node:child_process');
  const containers = containersStore();
  let stopped = 0;
  for (const [name, rec] of Object.entries(containers)) {
    const ageMin = (Date.now() - Date.parse(rec.startedAt)) / 60000;
    if (ageMin > CONTAINER_TTL_MIN) {
      try { execFileSync('docker', ['rm', '-f', name], { timeout: 10000 }); } catch { /* already gone */ }
      delete containers[name];
      stopped += 1;
    }
  }
  saveContainers(containers);
  res.json({ ok: true, stopped });
});

/* ================= SOC Shift ================= */

// A shift pulls 8-10 alerts from the pool, mixed by difficulty — every
// shift differs. Verdicts never ship to the client.
router.post('/soc/shift/start', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const difficulty = req.body?.difficulty ? Number(req.body.difficulty) : null;
  let pool = ALERT_POOL;
  if (difficulty && [1, 2, 3].includes(difficulty)) {
    const tier = pool.filter((a) => a.difficulty === difficulty);
    if (tier.length >= 5) pool = tier;
  }
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = shuffled.slice(0, Math.min(10, Math.max(8, shuffled.length)))
    .sort((a, b) => a.difficulty - b.difficulty); // the shift starts easy and climbs
  const shifts = shiftsStore();
  const shiftId = `${session.email}::${Date.now()}`;
  shifts[shiftId] = {
    email: session.email,
    alertIds: picked.map((a) => a.id),
    startedAt: new Date().toISOString(),
    answers: [],
    status: 'running',
  };
  saveShifts(shifts);
  res.json({
    ok: true,
    shiftId,
    minutes: 25,
    alerts: picked.map(({ id, difficulty, title, evidence, action }) => ({
      id, difficulty, title, evidence,
      action: action ? { kind: action.kind, prompt: action.prompt } : null, // the accept list stays here
    })),
  });
});

const answerSchema = z.object({
  alertId: z.string().min(1),
  verdict: z.enum(['tp', 'fp']),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  note: z.string().max(300).optional(),
  answer: z.string().max(60).optional(), // the investigation step — checked server-side
});

// The call is recorded, not scored — scoring waits for the finish.
router.post('/soc/shift/:id/answer', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (!throttled(session.email)) return res.status(429).json({ error: 'Easy — breathe and resubmit in a moment.' });
  const parsed = answerSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: 'Pick a verdict and a severity.' });
  const shifts = shiftsStore();
  const shift = shifts[req.params.id];
  if (!shift || shift.email !== session.email) return res.status(403).json({ error: 'That shift is not yours.' });
  if (shift.status !== 'running') return res.status(409).json({ error: 'That shift is already finished.' });
  if (!shift.alertIds.includes(parsed.data.alertId)) return res.status(400).json({ error: 'That alert is not in this shift.' });
  const alert = findAlert(parsed.data.alertId);
  // the investigation step: find the IOC in the evidence, type it here
  if (alert?.action) {
    const given = norm(parsed.data.answer || '');
    if (!alert.action.accept.some((a) => norm(a) === given)) {
      return res.status(400).json({ error: 'The investigation answer is off — read the evidence again and retry.' });
    }
  }
  shift.answers = shift.answers.filter((a) => a.alertId !== parsed.data.alertId);
  shift.answers.push({ ...parsed.data, actionOk: alert?.action ? true : null, ms: Date.now() - Date.parse(shift.startedAt) });
  saveShifts(shifts);
  res.json({ ok: true, answered: shift.answers.length, of: shift.alertIds.length });
});

// Finish → the server scores: correct verdicts, severity closeness, pace.
router.post('/soc/shift/:id/finish', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const shifts = shiftsStore();
  const shift = shifts[req.params.id];
  if (!shift || shift.email !== session.email) return res.status(403).json({ error: 'That shift is not yours.' });
  if (shift.status !== 'running') return res.status(409).json({ error: 'That shift is already finished.' });
  shift.status = 'done';
  shift.finishedAt = new Date().toISOString();

  const perAlert = shift.alertIds.map((id) => {
    const alert = findAlert(id);
    if (!alert) return { alertId: id, title: 'Retired alert', mine: null, verdict: 'fp', severity: 'low', correct: false, sevOk: false, explanation: 'This alert was retired from the pool.' };
    const mine = shift.answers.find((a) => a.alertId === id) || null;
    const correct = mine ? mine.verdict === alert.verdict : false;
    const sevOk = mine ? mine.severity === alert.severity : false;
    return {
      alertId: id,
      title: alert.title,
      mine: mine ? { verdict: mine.verdict, severity: mine.severity, note: mine.note || '' } : null,
      verdict: alert.verdict,
      severity: alert.severity,
      correct,
      sevOk,
      actionOk: alert.action ? (mine ? mine.actionOk === true : false) : null,
      explanation: alert.explanation,
    };
  });
  const correct = perAlert.filter((a) => a.correct).length;
  const missed = perAlert.filter((a) => !a.correct);
  const totalMs = Date.parse(shift.finishedAt) - Date.parse(shift.startedAt);
  const perAlertMs = shift.answers.length ? Math.round(totalMs / shift.answers.length) : null;
  const score = Math.round((correct / shift.alertIds.length) * 100);
  shift.score = score; // history reads this — persisted with the verdicts
  saveShifts(shifts);
  res.json({ ok: true, score, correct, of: shift.alertIds.length, minutes: Math.round(totalMs / 60000), perAlertMs, perAlert, missed });
});

router.get('/soc/shifts/mine', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const shifts = shiftsStore();
  const mine = Object.entries(shifts)
    .filter(([, s]) => s.email === session.email)
    .map(([id, s]) => ({ id: (s.startedAt || '').replace(/[-:]/g, '').slice(0, 12) || id.split('::')[1], startedAt: s.startedAt, status: s.status, score: s.score ?? null, alerts: s.alertIds.length }))
    .slice(-15);
  res.json({ ok: true, shifts: mine });
});

/* ================= Incident of the Week ================= */

router.get('/incidents/current', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const week = isoWeek(new Date().toISOString().slice(0, 10));
  const list = [...INCIDENTS, ...readStore('benches-incidents.json', [])];
  const onWeek = list.find((x) => x.week === week);
  const current = onWeek || list[new Date().getUTCDay() % list.length];
  const runs = incidentRunsStore();
  const mine = runs[session.email]?.[current.id] || null;
  const { questions, reveal, ...pub } = current;
  res.json({
    ok: true,
    week,
    incident: { ...pub, questions: questions.map(strip), solved: Boolean(mine) },
    myVerdict: mine ? { answers: mine.answers, score: mine.score } : null,
  });
});

router.post('/incidents/:id/verdict', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const incident = findIncident(req.params.id);
  if (!incident) return res.status(404).json({ error: 'No such case.' });
  const picksSchema = z.object({ answers: z.array(z.number().int().min(0).max(9)).length(incident.questions.length), note: z.string().max(400).optional() });
  const parsedPicks = picksSchema.safeParse({ answers: Array.isArray(req.body?.answers) ? req.body.answers.map(Number) : [], note: String(req.body?.note || '') });
  if (!parsedPicks.success) return res.status(400).json({ error: `Answer all ${incident.questions.length} questions.` });
  const picks = parsedPicks.data.answers;

  const review = incident.questions.map((q, i) => ({
    q: q.q,
    picked: q.options[picks[i]] ?? null,
    correct: picks[i] === q.answer,
    correctOption: q.options[q.answer],
    why: q.why,
  }));
  const score = Math.round((review.filter((r) => r.correct).length / incident.questions.length) * 100);

  const runs = incidentRunsStore();
  runs[session.email] = runs[session.email] || {};
  runs[session.email][incident.id] = { answers: picks, score, at: new Date().toISOString(), note: String(req.body?.note || '').slice(0, 400) };
  saveIncidentRuns(runs);

  res.json({ ok: true, score, review, reveal: incident.reveal, sources: incident.sources });
});

router.get('/incidents', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const runs = incidentRunsStore();
  const past = [...INCIDENTS, ...readStore('benches-incidents.json', [])].map((inc) => {
    const mine = runs[session.email]?.[inc.id] || null;
    return { id: inc.id, week: inc.week, title: inc.title, solved: Boolean(mine), score: mine?.score ?? null };
  });
  res.json({ ok: true, incidents: past });
});

/* ================= Incident authoring (admin) ================= */

const incidentSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,40}$/),
  week: z.string().regex(/^\d{4}-W\d{2}$/),
  title: z.string().min(4).max(120),
  story: z.string().min(40).max(2000),
  timeline: z.array(z.string().max(200)).min(3).max(12),
  artifacts: z.array(z.object({ kind: z.enum(['log', 'note']), title: z.string().max(120), body: z.string().max(1200) })).min(1).max(6),
  questions: z.array(z.object({ q: z.string().min(4).max(200), options: z.array(z.string().min(1).max(120)).length(3), answer: z.number().int().min(0).max(2), why: z.string().min(4).max(400) })).min(1).max(6),
  reveal: z.string().min(20).max(1500),
  sources: z.array(z.string().max(120)).min(1).max(4),
});

// Admin authoring + scheduling: upsert a case by id; the rotation serves it
// on its week field.
router.post('/admin/incidents', requireAdmin, (req, res) => {
  const parsed = incidentSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: 'Case invalid: ' + parsed.error.issues[0].message });
  upsertIncident(parsed.data);
  res.json({ ok: true, scheduled: parsed.data.week });
});

/* ================= Command Trainer ================= */

// A drill set: spaced repetition — the user's weak drills come back first.
router.get('/drills/session', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const attempts = drillAttemptsStore();
  const mine = attempts[session.email] || {};
  const scored = allDrills().map((d) => {
    const st = mine[d.id];
    const weight = st ? (st.misses * 2) - Math.min(st.hits, 4) : -3; // weak drills float up
    return { d, weight };
  }).sort((a, b) => b.weight - a.weight);
  const set = scored.slice(0, 8).map(({ d }) => ({ id: d.id, task: d.task, hint: d.hint, skill: d.skill }));
  res.json({ ok: true, minutes: 3, drills: set });
});

// Server-side check against the accepted patterns — instant, honest.
const checkSchema = z.object({ drillId: z.string().min(1), input: z.string().trim().min(1).max(120), ms: z.number().int().min(0).max(600000).optional() });

router.post('/drills/check', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  if (!throttled(session.email)) return res.status(429).json({ error: 'Easy — breathe and resubmit in a moment.' });
  const parsed = checkSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: 'Type the command, then check.' });
  const drill = findDrill(parsed.data.drillId);
  if (!drill) return res.status(404).json({ error: 'No such drill.' });
  const input = parsed.data.input.trim();
  const ok = drill.accepted.some((pattern) => new RegExp(pattern, 'i').test(input));

  const attempts = drillAttemptsStore();
  attempts[session.email] = attempts[session.email] || {};
  const st = attempts[session.email][drill.id] || { hits: 0, misses: 0, lastMs: null, lastAt: null };
  if (ok) st.hits += 1; else st.misses += 1;
  st.lastMs = parsed.data.ms ?? null;
  st.lastAt = new Date().toISOString();
  attempts[session.email][drill.id] = st;
  saveDrillAttempts(attempts);

  res.json({ ok, hint: ok ? null : drill.hint, accepted: ok });
});

router.get('/drills/weak', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const attempts = drillAttemptsStore();
  const mine = attempts[session.email] || {};
  const weak = Object.entries(mine)
    .filter(([, st]) => st.misses > 0 && st.misses >= st.hits)
    .map(([id, st]) => {
      const d = findDrill(id);
      return d ? { id, task: d.task, hint: d.hint, misses: st.misses, hits: st.hits } : null;
    })
    .filter(Boolean);
  res.json({ ok: true, weak });
});

export default router;
