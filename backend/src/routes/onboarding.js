import { Router } from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { markOnboarded, resolveSession, saveProfileDraft } from './auth.js';
import { ensurePlan } from '../lib/plangenerator.js';
import { llmAvailable, llmComplete } from '../lib/llm.js';
import { z } from 'zod';
import {
  INTEREST_OPTIONS, GOAL_OPTIONS, STAGE_OPTIONS, TIME_OPTIONS,
  cleanList, cleanStage, cleanTime,
  cleanTrack, cleanYear, cleanDailyTime, cleanPracticeTime,
  cleanSelfRating, cleanTargetDate, cleanRole, cleanPhone,
  cleanGradYear, cleanReminderTime,
} from '../lib/personalize.js';

const DATA_DIR = fileURLToPath(new URL('../../data/', import.meta.url));

async function readJSON(file, fallback) {
  try {
    return JSON.parse(await readFile(DATA_DIR + file, 'utf8'));
  } catch {
    return fallback;
  }
}

const str = (v, max) => String(v ?? '').trim().slice(0, max) || null;

const router = Router();

function sessionFrom(req) {
  const header = req.get('authorization') || '';
  return resolveSession(header.startsWith('Bearer ') ? header.slice(7) : '');
}

// Validate every onboarding field that is present in the request body.
// Unknown fields are ignored — the client only ever sends known answers.
function profilePatch(b = {}) {
  const patch = {};
  if (b.name !== undefined) {
    const name = str(b.name, 60);
    if (name) patch.name = name;
  }
  if (b.college !== undefined) patch.college = str(b.college, 120);
  if (b.track !== undefined) patch.track = cleanTrack(b.track);
  if (b.role !== undefined) patch.role = cleanRole(b.role);
  if (b.year !== undefined) patch.year = cleanYear(b.year);
  if (b.dailyTime !== undefined) patch.dailyTime = cleanDailyTime(b.dailyTime);
  if (b.practiceTime !== undefined) patch.practiceTime = cleanPracticeTime(b.practiceTime);
  if (b.targetDate !== undefined) patch.targetDate = cleanTargetDate(b.targetDate);
  if (b.selfRating !== undefined) patch.selfRating = cleanSelfRating(b.selfRating);
  // The WhatsApp nudge number is optional end to end; an invalid one simply
  // means "no number" — onboarding never blocks on it.
  if (b.phone !== undefined) patch.phone = cleanPhone(b.phone);
  // Plan length: 30-day sprint, 60-day season, or the 90-day arc.
  if (b.planDays !== undefined) {
    const n = Number(b.planDays);
    patch.planDays = [30, 60, 90].includes(n) ? n : 90;
  }
  // The new onboarding's four answers: goal, current situation, what the
  // student already knows, and the security role that pulls them.
  if (b.goal !== undefined) patch.goal = str(b.goal, 200);
  if (b.situation !== undefined) patch.situation = str(b.situation, 120);
  if (b.knowledge !== undefined) patch.knowledge = str(b.knowledge, 200);
  if (b.roleInterest !== undefined) patch.roleInterest = str(b.roleInterest, 80);
  // The five-question flow's answers: the role card they picked (with the
  // track + plan role derived on the client), college + graduation year,
  // the debugging-experience card (mirrored to selfRating), and the
  // nightly reminder slot they confirmed.
  if (b.roleChoice !== undefined) patch.roleChoice = str(b.roleChoice, 40);
  if (b.expChoice !== undefined) patch.expChoice = str(b.expChoice, 40);
  if (b.experience !== undefined) patch.experience = str(b.experience, 80);
  if (b.gradYear !== undefined) patch.gradYear = cleanGradYear(b.gradYear);
  if (b.reminderTime !== undefined) patch.reminderTime = cleanReminderTime(b.reminderTime);
  if (b.reminderOn !== undefined) patch.reminderOn = Boolean(b.reminderOn);
  // The chosen path (cybersecurity or AI/ML) and the knowledge-gauge result —
  // the gauge score is what adjusts where the personalised plan starts.
  if (b.path !== undefined) patch.path = ['cyber', 'aiml'].includes(b.path) ? b.path : null;
  if (b.gauge && typeof b.gauge === 'object') {
    patch.gauge = {
      score: Math.max(0, Math.min(10, Number(b.gauge.score) || 0)),
      of: Math.max(1, Math.min(10, Number(b.gauge.of) || 5)),
    };
  }
  return patch;
}

function daysUntil(dateISO, now = new Date()) {
  if (!dateISO) return null;
  const target = Date.parse(dateISO + 'T00:00:00Z');
  if (!Number.isFinite(target)) return null;
  const today = Date.parse(now.toISOString().slice(0, 10) + 'T00:00:00Z');
  return Math.round((target - today) / 86400000);
}

function formatDate(dateISO) {
  const d = new Date(dateISO + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) return dateISO;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// "Why this plan" — every line traces back to an answer the student gave.
// Nothing invented, no promises about features that don't exist yet.
function planWhy(p = {}) {
  const lines = [];
  const track = p.track && p.track !== 'Not sure' ? p.track : null;
  if (track) {
    lines.push(p.role
      ? `${track} track — pointed at ${p.role}.`
      : `${track} track — the skills that get you hired first.`);
  }
  if (p.selfRating) {
    lines.push(`Day 1 meets you where you are: ${p.selfRating.toLowerCase()}.`);
  }
  if (p.dailyTime) {
    lines.push(`${p.dailyTime.replace(' a day', '')} a day — small enough to actually happen.`);
  }
  if (p.practiceTime) {
    lines.push(`Your practice window is ${p.practiceTime.toLowerCase()} — the plan is built around it.`);
  }
  if (p.planDays === 30) {
    lines.push('A 30-day sprint — short enough to finish, intense enough to matter.');
  } else if (p.planDays === 60) {
    lines.push('A 60-day season — two months of compounding reps.');
  } else if (p.planDays === 90) {
    lines.push('The 90-day arc — the full run from first ticket to interview-ready.');
  }
  const days = daysUntil(p.targetDate);
  if (days !== null && days > 0) {
    lines.push(`${days} day${days === 1 ? '' : 's'} to your target (${formatDate(p.targetDate)}) — everything counts down to it.`);
  }
  lines.push('One path at a time. Change any answer later and the plan adapts.');
  return lines;
}

// GET /api/onboarding/draft — the server half of per-step saving: a student
// who bookmarks mid-flow or switches tabs gets their answered steps back.
router.get('/draft', (req, res) => {
  const session = sessionFrom(req);
  if (!session) {
    return res.status(401).json({ error: 'Not signed in.' });
  }
  res.json({
    ok: true,
    onboarded: Boolean(session.account.onboarded),
    profile: session.account.profile || {},
  });
});

// POST /api/onboarding/draft — one completed question at a time. Fails soft:
// the client keeps a local draft too, so a revoked token loses nothing.
router.post('/draft', (req, res) => {
  const session = sessionFrom(req);
  if (!session) {
    return res.status(401).json({ error: 'Not signed in.' });
  }
  if (session.account.onboarded) {
    return res.status(409).json({ error: 'This account already finished onboarding.' });
  }
  const patch = profilePatch(req.body || {});
  if (Object.keys(patch).length === 0) {
    return res.status(400).json({ error: 'Nothing to save.' });
  }
  saveProfileDraft(session.email, patch);
  res.json({ ok: true, saved: Object.keys(patch) });
});

// Save the finished onboarding. A signed-in student's account flips its
// onboarded flag (the gate the login flow checks); a visitor's answers are
// still recorded, just not linked to an account.
router.post('/', async (req, res) => {
  const b = req.body || {};
  const patch = profilePatch(b);
  const session = sessionFrom(req);
  const email = (session && session.email) || str(b.email, 120);

  const profile = {
    email,
    name: patch.name ?? null,
    college: patch.college ?? null,
    // College rides on the profile only — per the PRD it never personalizes
    // anything (single-student product, no college features).
    track: patch.track ?? 'Not sure',
    role: patch.role ?? null,
    year: patch.year ?? null,
    dailyTime: patch.dailyTime ?? null,
    practiceTime: patch.practiceTime ?? null,
    targetDate: patch.targetDate ?? null,
    selfRating: patch.selfRating ?? null,
    // The new onboarding's four answers + the UI-kit choice.
    goal: patch.goal ?? null,
    path: patch.path ?? null,
    gauge: patch.gauge ?? null,
    situation: patch.situation ?? null,
    knowledge: patch.knowledge ?? null,
    roleInterest: patch.roleInterest ?? null,
    // The five-question flow: the role card they picked, graduation year,
    // the debugging-experience card, and the nightly reminder they confirmed.
    roleChoice: patch.roleChoice ?? null,
    gradYear: patch.gradYear ?? null,
    experience: patch.experience ?? null,
    expChoice: patch.expChoice ?? null,
    reminderTime: patch.reminderTime ?? null,
    reminderOn: patch.reminderOn ?? true,
    // The plan length the student chose (30/60/90). The default covers every
    // request that predates the choice — including API clients from before it.
    planDays: patch.planDays ?? 90,
    // Only ride along when the request carried it — a final submit without a
    // phone must not wipe the number the draft already saved.
    ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
    // Legacy mirror: the dashboard/plan generators read target.role.
    target: { role: patch.role ?? null, company: '' },
    ambassador: null,
    avatar: null,
    createdAt: new Date().toISOString(),
  };

  // Name is optional in the new flow — it can be set later on the profile.

  let linked = false;
  if (email) {
    // Fresh answers win; anything the draft/Settings already stored that the
    // new flow doesn't collect is preserved, not wiped.
    const { email: _e, createdAt: _c, ...fresh } = profile;
    const merged = { ...(session?.account?.profile || {}), ...fresh };
    linked = markOnboarded(email, merged);
  }

  const doc = await readJSON('onboarding-profiles.json', []);
  doc.push(profile);
  await writeFile(DATA_DIR + 'onboarding-profiles.json', JSON.stringify(doc, null, 2));

  // The onboarding delivers the student's real plan: generated from their
  // answers, persisted per student, served on /app.
  const plan = linked ? ensurePlan(email, profile, new Date().toISOString().slice(0, 10)) : null;
  const planPreview = plan
    ? {
        startedAt: plan.startedAt,
        totalDays: plan.totalDays,
        week1Theme: plan.days[0].theme,
        firstTasks: plan.days[0].tasks.map((t) => t.title),
      }
    : null;

  res.status(201).json({
    ok: true,
    savedAt: profile.createdAt,
    accountLinked: linked,
    plan: planPreview,
    why: planWhy(profile),
  });
});

// Edit the signed-in student's profile (Settings). Only provided fields are
// merged; lists are validated against the same option sets as onboarding.
router.put('/', (req, res) => {
  const session = sessionFrom(req);
  if (!session) {
    return res.status(401).json({ error: 'Not signed in.' });
  }
  if (!session.account.onboarded) {
    return res.status(409).json({ error: 'Finish onboarding first — Settings edits your saved answers.' });
  }
  const b = req.body || {};
  const profile = { ...(session.account.profile || {}) };

  if (b.name !== undefined) {
    const name = str(b.name, 60);
    if (!name) return res.status(400).json({ error: 'Name cannot be empty.' });
    profile.name = name;
  }
  if (b.college !== undefined) profile.college = str(b.college, 120);
  if (b.track !== undefined) profile.track = cleanTrack(b.track);
  if (b.role !== undefined) profile.role = cleanRole(b.role);
  if (b.year !== undefined) profile.year = cleanYear(b.year);
  if (b.dailyTime !== undefined) profile.dailyTime = cleanDailyTime(b.dailyTime);
  if (b.practiceTime !== undefined) profile.practiceTime = cleanPracticeTime(b.practiceTime);
  if (b.targetDate !== undefined) profile.targetDate = cleanTargetDate(b.targetDate);
  if (b.selfRating !== undefined) profile.selfRating = cleanSelfRating(b.selfRating);
  // Empty string clears the nudge number; an invalid one is stored as "none".
  if (b.phone !== undefined) profile.phone = cleanPhone(b.phone);
  if (b.target !== undefined) {
    profile.target = {
      company: str(b.target?.company, 60) || '',
      role: str(b.target?.role, 60) || '',
    };
  }
  if (b.github !== undefined) profile.github = str(b.github, 40);
  if (b.interests !== undefined) profile.interests = cleanList(b.interests, new Set(INTEREST_OPTIONS), 6);
  if (b.goals !== undefined) profile.goals = cleanList(b.goals, new Set(GOAL_OPTIONS), 6);
  if (b.stage !== undefined) profile.stage = cleanStage(str(b.stage, 40), profile.stage || 'Exploring');
  if (b.timeCommitment !== undefined) profile.timeCommitment = cleanTime(str(b.timeCommitment, 40), profile.timeCommitment || '30 minutes a day');
  if (b.note !== undefined) profile.note = str(b.note, 300);
  if (b.aiPersonalization !== undefined) profile.aiPersonalization = b.aiPersonalization === true;

  // Keep the legacy role mirror in step with the canonical field.
  if (b.role !== undefined && profile.target) profile.target.role = profile.role;

  profile.updatedAt = new Date().toISOString();
  markOnboarded(session.email, profile);

  // The saved answers changed → caches refresh on next read.
  res.json({ ok: true, profile });
});


// ---------- the AI layer: personalised questions + the role that fits ----------
// Everything runs against the configured LLM (LLM_* in backend/.env) with a
// hard 8-second ceiling — the student's spinner never spins past ~10s. When
// the model is unavailable or answers nonsense, the deterministic banks
// below carry the flow instead. Same questions for the same answers.

const FALLBACK_CHECKS = {
  cyber: [
    { q: 'A page that looks like your bank asks you to “verify your password”. What is this?', options: ['Phishing', 'A security patch', 'A caching error'], answer: 0 },
    { q: 'What does two-factor authentication (2FA) add?', options: ['A faster login', 'A second proof of identity beyond the password', 'Encryption at rest'], answer: 1 },
    { q: 'Which port does HTTPS use by default?', options: ['22', '80', '443'], answer: 2 },
    { q: 'In a security team, what is a “cheat sheet”?', options: ['A list of leaked passwords', 'A quick-reference doc of commands and checks', 'A type of firewall'], answer: 1 },
    { q: 'What does SQL injection attack?', options: ['The Wi-Fi driver', 'The GPU', 'A database, through unsanitised input'], answer: 2 },
  ],
  aiml: [
    { q: 'What does “training” a model mean?', options: ['Compiling the code', 'Showing it data so it learns patterns', 'Charging the GPU'], answer: 1 },
    { q: 'An AI answer sounds confident but is wrong. That is called…', options: ['Overclocking', 'A cache hit', 'A hallucination'], answer: 2 },
    { q: 'What makes a good prompt?', options: ['The longest text possible', 'Context, a clear ask, and a way to verify', 'Writing it in capitals'], answer: 1 },
    { q: 'What is an automation “trigger”?', options: ['A firewall rule', 'A password', 'An event that starts a workflow — like a new email'], answer: 2 },
    { q: 'In ML, what is “ground truth”?', options: ['Verified real data used as the reference', 'A rumour', 'The exit node'], answer: 0, why: 'HTTPS always answers on port 443 — knowing the common ports is scanner vocabulary.' },
  ],
};

// Real questions for the topics people type. Keyword-matched; the AI writes
// these when it is up, this bank carries them when it is not.
const TOPIC_BANK = {
  cyber: {
    'port scanning': { area: 'port scanning', q: 'Which tool is the standard for port scanning?', options: ['Nmap', 'Excel', 'Figma'], answer: 0, keywords: ['port scan', 'nmap', 'ports'] },
    'code scanning': { area: 'code scanning', q: 'Scanning source code for security flaws before release is called…', options: ['SAST', 'MTTR', 'DNS'], answer: 0, keywords: ['code scan', 'sast', 'github code'] },
    phishing: { area: 'phishing', q: 'A mail from your bank asks you to log in via bank-verify.ru. The tell is…', options: ['The lookalike domain', 'The blue colour', 'The greeting'], answer: 0, keywords: ['phish'] },
    git: { area: 'git', q: 'What does `git push` do?', options: ['Uploads your commits to the remote repo', 'Deletes a branch', 'Installs Git'], answer: 0, keywords: ['git', 'github', 'commit'] },
    linux: { area: 'linux', q: 'Which command shows the manual of another command?', options: ['man', 'mknod', 'mv'], answer: 0, keywords: ['linux', 'terminal', 'man'] },
    networking: { area: 'networking', q: 'What does DNS do?', options: ['Turns names into IP addresses', 'Encrypts traffic', 'Blocks malware'], answer: 0, keywords: ['network', 'dns', 'ip'] },
    firewall: { area: 'firewall', q: 'A firewall primarily…', options: ['Filters traffic by rules', 'Renders pages', 'Hashes passwords'], answer: 0, keywords: ['firewall'] },
    encryption: { area: 'encryption', q: 'Encryption at rest means…', options: ['Stored data is unreadable without the key', 'Data is deleted', 'Data is in the cloud'], answer: 0, keywords: ['encrypt', 'at rest'] },
  },
  aiml: {
    prompting: { area: 'prompting', q: 'The strongest prompt includes…', options: ['Context, the ask, and a way to verify', 'One word', 'A poem'], answer: 0, keywords: ['prompt'] },
    python: { area: 'python', q: 'What does a Python function return?', options: ['A value it produces', 'Nothing ever', 'A password'], answer: 0, keywords: ['python', 'function'] },
    automations: { area: 'automations', q: 'An automation workflow needs…', options: ['A trigger and clear actions', 'Only a cron job', 'A chatbot'], answer: 0, keywords: ['automation', 'workflow', 'trigger'] },
    hallucination: { area: 'hallucination', q: 'A confident but wrong AI answer is a…', options: ['Hallucination', 'Cache hit', 'Reboot'], answer: 0, keywords: ['hallucinat'] },
  },
};

// A pool of REAL market paths — bigger than 3, so different students see
// different recommendations. The fallback comparator scores these against
// the student's areas, topics, and goal.
const ROLE_POOL = {
  cyber: [
    { name: 'SOC Analyst', fits: 'The standard entry door — you learn by defending, on real alerts.', salary: '₹4–8 LPA entry (India) · $65–95k (US)', competition: 'HIGH', japan: 'Strong — SOCs hire at volume, but so do applicants.', forKeys: ['zero', 'web', 'networking'], forGoals: ['get hired'] },
    { name: 'Detection Engineer', fits: 'You write the rules that flag attacks inside the SIEM.', salary: '₹6–12 LPA entry (India) · $90–130k (US)', competition: 'MEDIUM', japan: 'Strong — detection engineering is the newest SOC hire.', forKeys: ['scripting', 'networking', 'linux'] },
    { name: 'Cloud Security Engineer', fits: 'You secure the cloud that everything runs on.', salary: '₹6–13 LPA entry (India) · $95–135k (US)', competition: 'MEDIUM', japan: 'Strong — cloud-first enterprises dominate Japan.', forKeys: ['networking', 'linux', 'web'] },
    { name: 'Penetration Tester', fits: 'You break things on purpose — before real attackers do.', salary: '₹5–10 LPA entry (India) · $80–120k (US)', competition: 'MEDIUM', japan: 'Growing — red teams are standing up fast.', forKeys: ['scripting', 'linux'] },
    { name: 'AppSec Engineer', fits: 'You keep the code the company ships safe.', salary: '₹6–13 LPA entry (India) · $90–140k (US)', competition: 'MEDIUM', japan: 'Strong — appsec hires climb every year.', forKeys: ['web', 'scripting'] },
    { name: 'Security + AI Automation', fits: 'The rarest combo — you defend systems AND automate the defence.', salary: '₹6–14 LPA (India) · $100–150k (US)', competition: 'VERY LOW', japan: 'Premium — automation-first SOCs are the newest hires in Japan.', forKeys: ['scripting'] },
  ],
  aiml: [
    { name: 'AI Automation Engineer', fits: 'You build the workflows companies are desperate to automate — the fastest beginner win.', salary: '₹5–12 LPA entry (India) · $90–140k (US)', competition: 'LOW', japan: 'Strong — mid-DX-push enterprises are hiring builders.', forKeys: ['automations', 'zero', 'prompting'] },
    { name: 'ML Engineer', fits: 'The deeper craft — models, data, evaluation. Slower to enter, stronger ceiling.', salary: '₹6–15 LPA entry (India) · $100–150k (US)', competition: 'MEDIUM', japan: 'Strong — ML hiring outpaces the local supply.', forKeys: ['python', 'data'] },
    { name: 'AI Ops Specialist', fits: 'You run the AI the company already bought — the glue role.', salary: '₹5–11 LPA (India) · $85–130k (US)', competition: 'LOW', japan: 'Growing fast as bought AI needs operators.', forKeys: ['prompting', 'automations'] },
    { name: 'Data Scientist', fits: 'You turn data into decisions — the classic ML entry.', salary: '₹6–14 LPA entry (India) · $95–140k (US)', competition: 'MEDIUM', japan: 'Strong — data hiring climbs across industries.', forKeys: ['data', 'python'] },
    { name: 'AI Security Analyst', fits: 'You secure the AI systems everyone is deploying — the newest niche.', salary: '₹6–13 LPA entry (India) · $95–140k (US)', competition: 'VERY LOW', japan: 'Emerging — Japanese firms are just opening these seats.', forKeys: ['prompting', 'automations'] },
  ],
};

const FALLBACK_ROLES = {
  cyber: { name: 'SOC Analyst', salary: '₹4–8 LPA entry (India) · $65–95k (US)', market: '24/7 SOCs hire at volume — the standard entry door into security.', japan: 'Strong — Japan’s security talent shortfall is measured in the tens of thousands.', why: 'Starting from zero, the SOC is the honest door: real alerts, real judgement, built for learning fast.' },
  aiml: { name: 'AI Automation Engineer', salary: '₹5–12 LPA entry (India) · $90–140k (US)', market: 'Every company is automating something — the builders are scarce.', japan: 'Strong — Japanese enterprises are mid-DX-push and hiring builders.', why: 'You want to build — automations are the fastest way to touch real AI work.' },
};

function trackFacts({ path, goal, situation, knowledge }) {
  const t = path === 'aiml' ? 'AI & ML (automation, models, AI tooling)' : 'CYBERSECURITY (defending systems, SOC work)';
  return `Track: ${t}. Goal: ${goal || 'not stated'}. Current situation: ${situation || 'not stated'}. Already knows: ${knowledge || 'nothing yet'}.`;
}

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

const questionsSchema = z.object({
  questions: z.array(z.object({
    q: z.string().min(5).max(300),
    options: z.array(z.string().min(1).max(140)).length(3),
    answer: z.number().int().min(0).max(2),
  })).length(5),
});

const roleSchema = z.object({
  name: z.string().min(2).max(80),
  salary: z.string().min(5).max(200),
  market: z.string().min(10).max(300),
  japan: z.string().min(10).max(300),
  why: z.string().min(10).max(300),
});

// POST /generate-questions — the AI writes the 5-question skill check,
// calibrated to what the student just told us. Same answers → same check.
router.post('/generate-questions', async (req, res) => {
  const b = req.body || {};
  const p = String(b.path || '');
  if (!FALLBACK_CHECKS[p]) {
    return res.status(400).json({ error: 'Pick a track first.' });
  }
  const started = Date.now();
  const facts = trackFacts(b);
  let questions = null;
  let source = 'fallback';

  if (llmAvailable()) {
    const prompt = [
      `You build a 5-question skill check for a beginner training platform. The student is on the ${p === 'aiml' ? 'AI & ML' : 'CYBERSECURITY'} track.`,
      facts,
      'IMPORTANT: at least 3 of the 5 questions MUST be about the exact topics they typed (e.g. if they typed "port scanning" and "GitHub code scanning", ask about port-scanning tools and code-scanning SAST) — never substitute generic phishing questions for their topics.',
      'Calibrate to what they already know: total beginners get ultra-basic questions; people who know some basics get slightly deeper ones.',
      'Return ONLY valid JSON — no markdown, no commentary: {"questions":[{"q":"…","options":["…","…","…"],"answer":0}]} with exactly 5 questions.',
      'Each question: one sentence, exactly 3 options, answer = the index (0-2) of the correct option. Options are short and plausible.',
    ].join('\n');
    const raw = await llmComplete(prompt, { maxTokens: 800, timeoutMs: 8000 });
    if (raw) {
      const parsed = extractJson(raw);
      if (parsed) {
        const checked = questionsSchema.safeParse(parsed);
        if (checked.success) {
          questions = checked.data.questions;
          source = 'ai';
        }
      }
    }
  }

  if (!questions) questions = FALLBACK_CHECKS[p];
  res.json({ ok: true, questions, source, ms: Date.now() - started });
});

const pathsSchema = z.object({
  verdict: z.string().min(20).max(700),
  paths: z.array(z.object({
    name: z.string().min(2).max(80),
    fits: z.string().min(10).max(300),
    salary: z.string().min(5).max(200),
    competition: z.enum(['HIGH', 'MEDIUM', 'LOW', 'VERY LOW']),
    japan: z.string().min(10).max(300),
    best: z.boolean(),
  })).length(3),
});

// ---------- the adaptive diagnostic: per-area, per-level ----------
// The student picks the areas they know something about (or types their
// own topics); the AI builds small MCQs calibrated to exactly those areas
// and their level. The deterministic bank below carries it when the model
// is unavailable — same areas, same shape.

export const DIAG_BANK = {
  cyber: {
    networking: [
      { q: 'What does DNS do?', options: ['Turns names into IP addresses', 'Encrypts traffic', 'Blocks malware'], answer: 0, why: 'DNS is the phone book of the internet — it translates names you remember into IP addresses machines route to.' },
      { q: 'Which port does HTTPS use by default?', options: ['443', '22', '21'], answer: 0 },
      { q: 'What is an IP address?', options: ['A machine address on the network', 'A password', 'A file type'], answer: 0, why: 'An IP address is the machine\'s address on the network — packets carry it as the destination.' },
    ],
    web: [
      { q: 'What does HTML define?', options: ['The structure of a page', 'The server', 'Encryption'], answer: 0, why: 'HTML is the skeleton of a page — structure first, styling and behaviour come after.' },
      { q: 'Where does JavaScript usually run?', options: ['In the browser', 'On the DNS server', 'In the router'], answer: 0, why: 'JavaScript is the browser\'s language — it runs on the client, in your tab.' },
      { q: 'What is an API?', options: ['A way for two programs to talk', 'A password manager', 'A firewall'], answer: 0, why: 'An API is a contract that lets two programs talk — request in, structured answer out.' },
    ],
    linux: [
      { q: 'What does ls do in a terminal?', options: ['Lists files in a folder', 'Logs you out', 'Locks the system'], answer: 0, why: 'ls lists directory contents — the first command on any Linux box.' },
      { q: 'What does sudo mean?', options: ['Run a command as admin', 'A font', 'A protocol'], answer: 0, why: 'sudo runs one command as the admin (root) — power, and the thing attackers want.' },
      { q: 'Where are system logs usually stored?', options: ['/var/log', 'C:/Desktop', 'The BIOS'], answer: 0, why: '/var/log is where Linux keeps its memory — logs are the SOC\'s raw material.' },
    ],
    scripting: [
      { q: 'What is a variable?', options: ['A named value that can change', 'A hardcoded constant', 'A type of loop'], answer: 0, why: 'A variable is a named box that holds a value you can change — the first building block of code.' },
      { q: 'What does a for-loop do?', options: ['Repeats work', 'Deletes data', 'Ends a program'], answer: 0, why: 'A for-loop repeats work so you don\'t — automation starts here.' },
      { q: 'Why is Python common in security?', options: ['Small scripts that check things fast', 'It is the newest OS', 'It cannot run scripts'], answer: 0, why: 'Security work is glue work — small scripts that check, parse, and react. Python is made for that.' },
    ],
  },
  aiml: {
    prompting: [
      { q: 'What makes an AI answer useful?', options: ['Context plus a clear ask', 'Longest possible text', 'Asking five things at once'], answer: 0 },
      { q: 'What should you do with an AI output before using it?', options: ['Verify at least one thing', 'Trust it fully', 'Copy it twice'], answer: 0 },
    ],
    python: [
      { q: 'What is a variable?', options: ['A named value that can change', 'A hardcoded constant', 'A type of loop'], answer: 0 },
      { q: 'What does a function return?', options: ['A value it produces', 'Nothing ever', 'A password'], answer: 0 },
    ],
    data: [
      { q: 'What is a dataset?', options: ['Organised examples a model learns from', 'A spreadsheet app', 'A type of cable'], answer: 0 },
      { q: 'Why is bad data a problem?', options: ['Models learn the wrong patterns', 'It crashes the internet', 'Data cannot be bad'], answer: 0 },
    ],
    automations: [
      { q: 'What is an automation trigger?', options: ['An event that starts a workflow', 'A password', 'A firewall rule'], answer: 0 },
      { q: 'What does an automation action do?', options: ['Performs the step the trigger started', 'Blocks emails', 'Encrypts the CPU'], answer: 0 },
    ],
  },
};

const diagSchema = z.object({
  questions: z.array(z.object({
    area: z.string().min(2).max(40),
    q: z.string().min(5).max(300),
    options: z.array(z.string().min(1).max(140)).length(3),
    answer: z.number().int().min(0).max(2),
  })).min(3).max(8),
});

// POST /diagnostic — adaptive MCQs for exactly the areas they picked (and
// the topics they typed). AI-built when the model is up; the bank otherwise.
router.post('/diagnostic', async (req, res) => {
  const b = req.body || {};
  const p = String(b.path || '');
  if (!DIAG_BANK[p]) return res.status(400).json({ error: 'Pick a track first.' });
  const areas = Array.isArray(b.areas) ? b.areas.map(String).filter((a) => DIAG_BANK[p][a]).slice(0, 4) : [];
  const topics = String(b.topics || '').trim().slice(0, 200);
  if (areas.length === 0 && !topics) {
    return res.status(400).json({ error: 'Pick at least one area — or type the topics you know.' });
  }
  const started = Date.now();
  let questions = null;
  let source = 'fallback';

  if (llmAvailable()) {
    const prompt = [
      'Build a SHORT diagnostic quiz on the ' + (p === 'aiml' ? 'AI & ML (automation, models)' : 'CYBERSECURITY') + ' track for one student.',
      'Areas they picked: ' + (areas.join(', ') || 'none') + '. Extra topics they typed: ' + (topics || 'none') + '.',
      'For EACH area write 2 small multiple-choice questions (exactly 3 options, one correct), calibrated to a total beginner unless their answers clearly say otherwise. If they typed extra topics, add 1-2 questions on those.',
      'Total: 4 to 6 questions. Tag every question with its area.',
      'Return ONLY valid JSON - no markdown: {"questions":[{"area":"...","q":"...","options":["...","...","..."],"answer":0}]}',
    ].join('\n');
    const raw = await llmComplete(prompt, { maxTokens: 900, timeoutMs: 8000 });
    if (raw) {
      const parsed = extractJson(raw);
      if (parsed) {
        const checked = diagSchema.safeParse(parsed);
        if (checked.success) {
          questions = checked.data.questions;
          source = 'ai';
        }
      }
    }
  }

  if (!questions) {
    questions = [];
    for (const a of areas) {
      for (const m of DIAG_BANK[p][a] || []) {
        questions.push({ area: a, q: m.q, options: m.options, answer: m.answer });
      }
    }
    // Typed topics get real questions too: match them against the topic bank
    // by keyword, then pad from the area banks.
    const kw = topics.toLowerCase();
    const matched = Object.entries(TOPIC_BANK[p] || {}).filter(([name, m]) => {
      const hit = (m.keywords || []).some((k) => kw.includes(k)) || kw.includes(name.toLowerCase().split(' ')[0]);
      return hit;
    }).map(([, m]) => m);
    for (const m of matched) {
      if (questions.length >= 5) break;
      if (!questions.some((q) => q.q === m.q)) {
        questions.push({ area: m.area, q: m.q, options: m.options, answer: m.answer });
      }
    }
    for (const m of FALLBACK_CHECKS[p] || []) {
      if (questions.length >= 5) break;
      if (!questions.some((q) => q.q === m.q)) questions.push(m);
    }
  }
  res.json({ ok: true, questions, source, ms: Date.now() - started });
});

// The 2025 market reality the AI must be honest about: the classic SOC
// Analyst door is the most crowded entry point in tech, while AI-automation
// skills are scarce — very few people can build them, so competition there
// is thin and the pay is premium.
const FALLBACK_PATHS = {
  cyber: {
    verdict: 'Straight answer: the SOC Analyst door is real, but it is the most crowded entry point in tech — thousands apply for the same L1 seats. The better bet in this market is AI automation: almost nobody can build it, competition is thin, and the pay is higher. The strongest honest route — start the SOC path for fundamentals, build AI automation on the side, and let the combined profile do the talking.',
    paths: [
      { name: 'SOC Analyst', fits: 'The standard entry door — you learn by defending, on real alerts.', salary: '₹4–8 LPA entry (India) · $65–95k (US)', competition: 'HIGH', japan: 'Strong — SOCs hire at volume, but so do applicants.', best: false },
      { name: 'AI Automation Engineer', fits: 'You build the bots that do the boring work — the skill every team is short of.', salary: '₹5–12 LPA entry (India) · $90–140k (US)', competition: 'LOW', japan: 'Strong — mid-DX-push enterprises are hiring builders.', best: true },
      { name: 'Security + AI Automation', fits: 'The rarest combo — you defend systems AND automate the defence.', salary: '₹6–14 LPA (India) · $100–150k (US)', competition: 'VERY LOW', japan: 'Premium — automation-first SOCs are the newest hires in Japan.', best: false },
    ],
  },
  aiml: {
    verdict: 'Straight answer: pure ML engineering roles expect degrees and competition is heavy — but AI automation is where a beginner can win fast, because almost nobody can wire AI into real business work. The better bet in this market: build automations first, layer ML depth as you go, and let the security angle double your openings.',
    paths: [
      { name: 'AI Automation Engineer', fits: 'You build the workflows companies are desperate to automate — the fastest beginner win.', salary: '₹5–12 LPA entry (India) · $90–140k (US)', competition: 'LOW', japan: 'Strong — mid-DX-push enterprises are hiring builders.', best: true },
      { name: 'ML Engineer', fits: 'The deeper craft — models, data, evaluation. Slower to enter, stronger ceiling.', salary: '₹6–15 LPA entry (India) · $100–150k (US)', competition: 'MEDIUM', japan: 'Strong — ML hiring outpaces the local supply.', best: false },
      { name: 'Security + AI Automation', fits: 'The rarest combo — you defend systems AND automate the defence.', salary: '₹6–14 LPA (India) · $100–150k (US)', competition: 'VERY LOW', japan: 'Premium — automation-first SOCs are the newest hires in Japan.', best: false },
    ],
  },
};

// POST /recommend-paths — the AI compares 3 paths against the student's
// answers and the market, and answers "which one is better" plainly.
router.post('/recommend-paths', async (req, res) => {
  const b = req.body || {};
  const p = String(b.path || '');
  if (!FALLBACK_PATHS[p]) {
    return res.status(400).json({ error: 'Pick a track first.' });
  }
  const facts = trackFacts(b);
  let result = null;
  let source = 'fallback';

  if (llmAvailable()) {
    const prompt = [
      'A student finished onboarding for a cybersecurity + AI/ML training platform. Compare 3 paths for them and answer "which one is better" like a direct, honest mentor.',
      facts,
      'Their diagnostic result: ' + (b.score ?? 0) + ' of ' + (b.of ?? 5) + ' correct'
        + (Array.isArray(b.strong) && b.strong.length ? ', strong in ' + b.strong.join(', ') : '')
        + (Array.isArray(b.weak) && b.weak.length ? ', lacking in ' + b.weak.join(', ') : '')
        + '. Extra topics they typed: ' + (b.topics || 'none') + '.',
      'The 2025 market reality you MUST respect: SOC Analyst is the most crowded entry door in tech (HIGH competition). AI automation skills are scarce (LOW competition) and pay premium. Security + AI Automation is the rarest combo (VERY LOW competition).',
      'Give exactly 3 paths — the 3 BEST REAL roles for this exact student in this market. They must vary with the student: pick from Detection Engineer, Cloud Security Engineer, AppSec Engineer, Penetration Tester, Incident Responder, Threat Intel Analyst, GRC Analyst, DevSecOps, SOC Analyst, Security + AI Automation, ML Engineer, AI Automation Engineer, AI Ops — the 3 that genuinely fit these answers.',
      'Each path: why it fits THIS student, entry salary (India ₹ LPA + US $), the honest competition level, and the chances in Japan.',
      'Mark exactly one as best:true — the better bet in THIS market for THIS student.',
      'Then "verdict": 2-3 plain sentences answering "which one is better?" directly, naming the winner and the reason.',
      'Return ONLY valid JSON — no markdown: {"verdict":"…","paths":[{"name":"…","fits":"…","salary":"…","competition":"HIGH|MEDIUM|LOW|VERY LOW","japan":"…","best":true|false}]} with exactly 3 paths.',
    ].join('\n');
    const raw = await llmComplete(prompt, { maxTokens: 700, timeoutMs: 8000 });
    if (raw) {
      const parsed = extractJson(raw);
      if (parsed) {
        const checked = pathsSchema.safeParse(parsed);
        if (checked.success) {
          result = checked.data;
          source = 'ai';
        }
      }
    }
  }

  if (!result) {
    // The deterministic comparison: score a pool of real roles against the
    // student's areas, typed topics, and goal — take the top 3, honestly
    // labelled. The pool is bigger than 3, so different students see
    // different paths; a total beginner is not handed roles that assume
    // skills they said they don't have.
    const kw = ((b.topics || '') + ' ' + (b.knowledge || '')).toLowerCase();
    const zero = kw.includes('zero') || kw.includes('nothing');
    const pool = ROLE_POOL[p] || [];
    const scored = pool.map((r) => {
      const keys = r.forKeys || [];
      let n = keys.filter((k) => kw.includes(k)).length;
      if ((r.forGoals || []).some((g) => (b.goal || '').toLowerCase().includes(g))) n += 2;
      if (zero) {
        if (keys.includes('zero')) n += 1;
        n -= keys.filter((k) => k !== 'zero').length * 1.5;
      }
      return { r, n };
    }).sort((a, b2) => b2.n - a.n);
    const top = scored.slice(0, 3);
    const comp = { MEDIUM: 'steady demand, steady competition', LOW: 'thin competition — few can do this', 'VERY LOW': 'almost nobody competes here' };
    const winner = top[0]?.r;
    const winLine = !winner
      ? 'start from the fundamentals — everything else builds on them. '
      : winner.competition === 'HIGH'
        ? winner.name + ' is the standard first door — real and hireable, but the most crowded entry point in tech, so you build an edge beyond the CV. '
        : winner.name + ' is the better bet for you in this market — the competition there is ' + (comp[winner.competition] || winner.competition) + ', and it fits what you already told us. ';
    result = {
      verdict: 'Straight answer: ' + winLine
        + (top[1] ? top[1].r.name + ' is the strong second. ' : '')
        + 'Every path here is a real 2025 role — the honest competition level is on each card.',
      paths: top.map(({ r }, i) => ({
        name: r.name,
        fits: r.fits,
        salary: r.salary,
        competition: r.competition,
        japan: r.japan,
        best: i === 0,
      })),
    };
  }
  res.json({ ok: true, ...result, source, ms: Date.now() - (req.body?._started || 0) });
});

export default router;
