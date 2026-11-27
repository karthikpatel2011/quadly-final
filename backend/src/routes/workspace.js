// The simulated first job — onboarding state, file-backed per student
// (backend/data/job-onboarding.json). The student is hired at Setu Freight:
// a short self-interview for the manager, the company repo step (real copy-
// paste Git commands), the VS Code step, and the ID card. Step marks are the
// only client input; everything else is assigned here, deterministically.

import { Router } from 'express';
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { resolveSession } from './auth.js';
import { llmAvailable, llmComplete } from '../lib/llm.js';
import { ensurePlan } from '../lib/plangenerator.js';

const MANAGER = { name: 'Priya Nair', title: 'Engineering Manager' };
const todayISO = () => new Date().toISOString().slice(0, 10);

const DATA_DIR = path.resolve(import.meta.dirname, '../../data/');
const FILE = path.join(DATA_DIR, 'job-onboarding.json');

const COMPANY = {
  name: 'Setu Freight',
  repo: 'https://github.com/setu-freight/ops-console.git',
  repoName: 'ops-console',
  role: 'Intern — Ops Tooling',
};

function readDoc() {
  try {
    return JSON.parse(readFileSync(FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeDoc(doc) {
  mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.tmp`;
  writeFileSync(tmp, JSON.stringify(doc, null, 2));
  renameSync(tmp, FILE);
}

function hash(strVal) {
  let h = 2166136261;
  for (let i = 0; i < strVal.length; i++) {
    h ^= strVal.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// First hiring is lazy: the record (company, repo, employee id) is assigned
// the first time the student opens the Workspace.
function recordFor(doc, email) {
  if (!doc[email] || typeof doc[email] !== 'object') {
    doc[email] = {
      company: COMPANY.name,
      repo: COMPANY.repo,
      repoName: COMPANY.repoName,
      role: COMPANY.role,
      empId: `EMP-${1000 + (hash(`emp::${email}`) % 9000)}`,
      joinedAt: new Date().toISOString(),
      interview: null,
      steps: { interview: false, repo: false, vscode: false, card: false, morning: false, firstday: false },
    };
    writeDoc(doc);
  }
  return doc[email];
}

const router = Router();

function requireUser(req, res) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const session = resolveSession(token);
  if (!session) {
    res.status(401).json({ error: 'Not signed in.' });
    return null;
  }
  return session;
}

// What the manager already knows from the student's onboarding profile —
// the interview arrives pre-filled, so the student corrects rather than
// writes ("they should not do anything" beyond a line or two).
function buildPrefill(profile = {}) {
  return {
    language: '',
    skills: profile.selfRating || '',
    built: '',
    time: profile.dailyTime || '',
    goal: profile.target?.role ? `A ${profile.target.role} role` : '',
  };
}

// The job: company, repo, employee id, the saved interview, step marks.
router.get('/job', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const doc = readDoc();
  const rec = recordFor(doc, session.email);
  res.json({
    ok: true,
    job: rec,
    prefill: buildPrefill(session.account.profile || {}),
  });
});

const interviewSchema = z.object({
  answers: z.object({
    language: z.string().trim().min(1).max(80),
    skills: z.string().trim().min(1).max(300),
    built: z.string().trim().min(1).max(300),
    time: z.string().trim().min(1).max(80),
    goal: z.string().trim().min(1).max(300),
  }),
});

// The self-interview — one honest line each, saved for the manager.
router.post('/job/interview', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const parsed = interviewSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Answer all four questions — one line each is enough.' });
  }
  const doc = readDoc();
  const rec = recordFor(doc, session.email);
  rec.interview = { ...parsed.data.answers, at: new Date().toISOString() };
  rec.steps.interview = true;
  writeDoc(doc);
  res.json({ ok: true, job: rec });
});

const stepSchema = z.object({ id: z.enum(['repo', 'vscode', 'card', 'morning', 'firstday']) });

// A step completed. Order is enforced: repo/vscode/card are the first-day
// setup; 'morning' is the ID-card hero dismissed (the manager's first
// message takes over); 'firstday' is the first ticket finished and raised.
router.post('/job/step', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const parsed = stepSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Unknown step.' });
  }
  const doc = readDoc();
  const rec = recordFor(doc, session.email);
  const s = rec.steps;
  // No skipping the first day: card needs the first three; the morning
  // message needs the card; the first ticket needs the morning message.
  if (parsed.data.id === 'card' && !(s.interview && s.repo && s.vscode)) {
    return res.status(409).json({ error: 'Finish the first three steps first — the card comes at the end.' });
  }
  if (parsed.data.id === 'morning' && !s.card) {
    return res.status(409).json({ error: 'Take your ID card first.' });
  }
  if (parsed.data.id === 'firstday' && !s.morning) {
    return res.status(409).json({ error: 'Read your manager’s first message first.' });
  }
  rec.steps[parsed.data.id] = true;
  writeDoc(doc);
  res.json({ ok: true, job: rec });
});

// ---------- the first morning: the manager's message + the first ticket ----------

const firstNameOf = (profile) => String(profile?.name || 'there').trim().split(/\s+/)[0] || 'there';

function fallbackMorningMessage(name, ticket, minutes) {
  return `Morning, ${name} — day one. Your first ticket is on your desk: “${ticket}”. About ${minutes} minutes of honest work. Finish it, raise it, and you’re officially started. Welcome aboard.`;
}

/** The ticket is the student's real plan work: today's first open task, or
 *  the first of the day when everything is already raised. */
function firstTicketFor(session, email, profile) {
  const hasHistory = Object.keys(session.account.dashboard?.done || {}).length > 0;
  const plan = session.account.onboarded ? ensurePlan(email, profile || {}, session.account.createdAt?.slice(0, 10) || todayISO(), hasHistory) : null;
  const date = todayISO();
  const day = plan?.days.find((d) => d.date === date) || plan?.days[0] || null;
  if (!day) return null;
  const doneMap = session.account.dashboard?.done || {};
  const doneIds = new Set(doneMap[day.date] || []);
  const tasks = day.tasks.map((t) => ({ ...t, done: doneIds.has(t.id) }));
  const ticket = tasks.find((t) => !t.done) || tasks[0];
  return ticket ? { ...ticket, dayDate: day.date } : null;
}

// GET /workspace/firstday — the manager's morning message (written by the
// LLM when the API key is configured; a deterministic welcome otherwise) and
// the one small ticket that completes day one. The message is written once
// per student and cached in the job record, so it never re-words itself.
router.get('/firstday', async (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const doc = readDoc();
  const rec = recordFor(doc, session.email);
  if (!rec.steps.card) {
    return res.status(409).json({ error: 'Take your ID card first — the message comes with it.' });
  }
  const profile = session.account.profile || {};
  const ticket = firstTicketFor(session, session.email, profile);
  if (!ticket) {
    return res.status(503).json({ error: 'No plan found — finish onboarding first.' });
  }

  // A cached message that predates a plan change (e.g. the ramp update
  // replacing the day-one ticket) is stale: the fallback message must name
  // the real ticket. AI-written ones stay — they were framed for the person,
  // not the literal title.
  const cachedMessage = rec.firstday?.message;
  const staleMessage = Boolean(
    cachedMessage && rec.firstday?.ai !== true && ticket.title
      && !cachedMessage.includes(ticket.title.slice(0, 24)),
  );
  if (!cachedMessage || staleMessage) {
    const name = firstNameOf(profile);
    let message = null;
    let ai = false;
    if (llmAvailable()) {
      const prompt = [
        `You are ${MANAGER.name}, the ${MANAGER.title} at Setu Freight, a fictional logistics company.`,
        `${name} is a new ${rec.role} intern; today is their first day.`,
        'Write their first morning message: greet them in one short sentence, hand them exactly this first ticket,',
        `and close with one line of encouragement. The ticket: "${ticket.title}" — ${ticket.detail} (${ticket.minutes} minutes).`,
        'WhatsApp-tone, plain text, at most one emoji, 55 words maximum, no sign-off, no subject line.',
      ].join(' ');
      message = await llmComplete(prompt);
      ai = Boolean(message);
    }
    if (!message) message = fallbackMorningMessage(name, ticket.title, ticket.minutes || 15);
    rec.firstday = { message, ai, at: new Date().toISOString() };
    writeDoc(doc);
  }

  res.json({
    ok: true,
    manager: MANAGER,
    message: rec.firstday.message,
    ai: rec.firstday.ai === true,
    ticket,
    raised: Boolean(ticket.done),
  });
});

// ---------- the manager: always present, rate-limited, work-only ----------

const MANAGER_ASK_CAP = 10; // answers per day — the manager is for the job, not chatter
const MANAGER_QUESTION_MAX = 300;
const MANAGER_CHAT_LIMIT = 12; // bubbles kept per student

// The deterministic topical gate — mirrors the LLM instruction so the
// manager stays in scope even with no API key configured.
const WORK_TOPICS = /\b(ticket|tickets|repo|git|commit|push|branch|readme|setu|freight|company|plan|day|streak|intern|manager|task|tasks|error|bug|fix|deploy|build|test|terminal|command|folder|project|work|raise|raised|score|today|tomorrow|schedule|vscode|vs code|code)\b/i;

const inCharacterRefusal = () => 'Hm — that\u2019s above my pay grade. Ask me about your tickets, the repo, VS Code, or your plan.';

// GET /workspace/manager — the post-hire dashboard: how much is done, and
// the manager with the chat so far.
router.get('/manager', (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const doc = readDoc();
  const rec = recordFor(doc, session.email);
  if (!rec.steps.firstday) {
    return res.status(409).json({ error: 'Finish day one first — the manager opens up after your first ticket.' });
  }
  const profile = session.account.profile || {};
  const plan = ensurePlan(session.email, profile, session.account.createdAt?.slice(0, 10) || todayISO(), Object.keys(session.account.dashboard?.done || {}).length > 0);
  const date = todayISO();
  const day = plan.days.find((d) => d.date === date) || null;
  const doneMap = session.account.dashboard?.done || {};
  const tasks = day ? day.tasks.map((t) => ({ ...t, done: (doneMap[date] || []).includes(t.id) })) : [];
  const asks = rec.managerAsk?.date === date ? rec.managerAsk.n : 0;

  // The week strip: verified tasks per day, the last 7 (counts only).
  const week = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.parse(`${date}T00:00:00Z`) - i * 86_400_000).toISOString().slice(0, 10);
    week.push({ date: d, n: (doneMap[d] || []).length });
  }
  // The plan so far: raised tasks against the plan's whole pool.
  let sofarDone = 0;
  let sofarTotal = 0;
  for (const d of plan.days) {
    sofarTotal += d.tasks.length;
    const dn = doneMap[d.date] || [];
    sofarDone += d.tasks.filter((t) => dn.includes(t.id)).length;
  }
  const nextDay = plan.days.find((d) => d.day === (day?.day ?? 0) + 1);

  // This week's tickets: the current 7-day block of the plan, today left out
  // (today has its own section). Read-only previews — raising happens on the
  // day itself, with proof.
  const dayNumberNow = day?.day ?? 1;
  const weekNumberNow = Math.min(Math.ceil(dayNumberNow / 7), Math.ceil(plan.totalDays / 7));
  const weekStartDay = (weekNumberNow - 1) * 7 + 1;
  const weekEndDay = Math.min(weekNumberNow * 7, plan.totalDays);
  const weekTickets = plan.days
    .filter((d) => d.day >= weekStartDay && d.day <= weekEndDay && d.date !== date)
    .map((d) => ({
      date: d.date,
      day: d.day,
      label: new Date(`${d.date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }),
      tasks: d.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        done: (doneMap[d.date] || []).includes(t.id),
        minutes: t.minutes || null,
      })),
    }));

  res.json({
    ok: true,
    manager: MANAGER,
    identity: {
      company: rec.company,
      role: rec.role,
      empId: rec.empId,
      repoName: rec.repoName,
      repo: rec.repo,
    },
    progress: {
      dayNumber: day?.day ?? null,
      totalDays: plan.totalDays,
      tasksToday: tasks.length,
      raisedToday: tasks.filter((t) => t.done).length,
      todayTasks: tasks.map((t) => ({ id: t.id, title: t.title, detail: t.detail || '', done: t.done, minutes: t.minutes || null })),
    },
    week,
    weekTickets,
    sofar: { done: sofarDone, total: sofarTotal },
    nextTheme: nextDay?.theme || null,
    asksLeft: Math.max(0, MANAGER_ASK_CAP - asks),
    chat: (Array.isArray(rec.managerChat) ? rec.managerChat : []).slice(-MANAGER_CHAT_LIMIT),
  });
});

const askSchema = z.object({ question: z.string().trim().min(2).max(MANAGER_QUESTION_MAX) });

async function managerReply(session, rec, profile, question, chat) {
  const plan = ensurePlan(session.email, profile, session.account.createdAt?.slice(0, 10) || todayISO(), Object.keys(session.account.dashboard?.done || {}).length > 0);
  const date = todayISO();
  const day = plan.days.find((d) => d.date === date) || null;
  const doneMap = session.account.dashboard?.done || {};
  const raisedToday = day ? day.tasks.filter((t) => (doneMap[date] || []).includes(t.id)).length : 0;
  const facts = [
    `Student: ${profile.name || 'the intern'}; role: ${rec.role} at ${rec.company}.`,
    `Today is day ${day?.day ?? '\u2014'} of ${plan.totalDays}; ${raisedToday} of ${day?.tasks.length ?? 0} tasks raised.`,
    day ? `Today\u2019s tasks: ${day.tasks.map((t) => t.title).join('; ')}.` : 'The plan has ended.',
    `Repo: ${rec.repoName}; manager: ${MANAGER.name}, ${MANAGER.title}.`,
  ].join(' ');

  if (llmAvailable()) {
    const history = chat.slice(-6)
      .map((m) => `${m.role === 'manager' ? 'Manager' : 'Intern'}: ${String(m.text).slice(0, 200)}`)
      .join('\n');
    const prompt = [
      `You are ${MANAGER.name}, the ${MANAGER.title} at Setu Freight, a simulated logistics company — warm, brief, practical.`,
      facts,
      history ? `Recent chat:\n${history}` : '',
      `The intern asks: "${question}"`,
      'Answer ONLY questions about the job: tickets, the repo, Git, VS Code, the company, the daily plan, the streak, or interview prep.',
      'Anything off-topic (general chat, news, people, entertainment) gets ONE short in-character refusal pointing back to the work.',
      'Max 60 words, plain text, at most one emoji, no sign-off.',
    ].filter(Boolean).join('\n');
    const out = await llmComplete(prompt);
    if (out) return out;
  }

  // Deterministic fallback: a handful of honest, topic-keyed answers.
  if (!WORK_TOPICS.test(question)) return inCharacterRefusal();
  const q = question.toLowerCase();
  if (/git|commit|push|log|branch/.test(q)) {
    return `Inside ${rec.repoName}: git status shows what changed, git add picks the files, git commit -m "what you did" seals it. git log is the history. Raise the ticket once the commit lands.`;
  }
  if (/vscode|vs code|folder|open/.test(q)) {
    return `Open the ${rec.repoName} folder in VS Code — File, Open Folder. The README is the map; start there and read one file today.`;
  }
  if (/error|bug|fix|broken|not working/.test(q)) {
    return 'Paste the exact error and the command you ran. Read it once before asking AI — half the time the line number already tells the story.';
  }
  if (/company|setu|freight|manager|intern/.test(q)) {
    return `${rec.company} moves freight; our team keeps the ops console honest. Your job here is simple: one ticket a day, raised properly. That is the whole contract.`;
  }
  if (day) {
    return `Today is day ${day.day} of ${plan.totalDays}: ${day.tasks.map((t) => t.title).join('; ')}. ${raisedToday >= day.tasks.length ? 'All raised — clean day.' : `${day.tasks.length - raisedToday} still open. Finish it, then raise it.`}`;
  }
  return 'Ask me about your tickets, the repo, Git, or VS Code — that is what I am here for.';
}

// POST /workspace/manager/ask — one question, capped per day, work topics
// only. The reply and the chat persist in the job record.
router.post('/manager/ask', async (req, res) => {
  const session = requireUser(req, res);
  if (!session) return;
  const parsed = askSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Ask the manager in a sentence or two.' });
  }
  const doc = readDoc();
  const rec = recordFor(doc, session.email);
  if (!rec.steps.firstday) {
    return res.status(409).json({ error: 'Finish day one first — the manager opens up after your first ticket.' });
  }
  const date = todayISO();
  const asks = rec.managerAsk?.date === date ? rec.managerAsk.n : 0;
  if (asks >= MANAGER_ASK_CAP) {
    return res.status(429).json({ error: `The manager is heads-down for today — ${MANAGER_ASK_CAP} answers a day. Back tomorrow morning.` });
  }

  const chat = Array.isArray(rec.managerChat) ? rec.managerChat : [];
  const reply = await managerReply(session, rec, session.account.profile || {}, parsed.data.question, chat);
  const nextChat = [
    ...chat,
    { role: 'student', text: parsed.data.question, at: new Date().toISOString() },
    { role: 'manager', text: reply, at: new Date().toISOString() },
  ].slice(-MANAGER_CHAT_LIMIT);

  rec.managerChat = nextChat;
  rec.managerAsk = { date, n: asks + 1 };
  writeDoc(doc);
  res.json({ ok: true, reply, asksLeft: Math.max(0, MANAGER_ASK_CAP - (asks + 1)), chat: nextChat });
});

export default router;
