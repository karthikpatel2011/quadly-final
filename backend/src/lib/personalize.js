// Central personalization service — the brief's "one central intelligence
// layer". Deterministic rule engine always works; when an LLM key is
// configured AND the student keeps personalization on, the LLM refines the
// result against a strict schema. Neither path invents facts: recommendations
// derive from the student's own onboarding answers and Quadly activity only.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { llmAvailable, llmComplete } from './llm.js';
import { getPlan } from './plangenerator.js';
import { drillDaysFor } from './practice/store.js';

const DATA_DIR = fileURLToPath(new URL('../../data/', import.meta.url));
const FILE = DATA_DIR + 'ai-profile.json';

// The exact onboarding option lists (frontend mirrors these).
export const INTEREST_OPTIONS = [
  'Frontend development', 'Backend development', 'Full-stack development',
  'Artificial intelligence', 'Machine learning', 'Data science',
  'Cybersecurity', 'Cloud engineering', 'DevOps / Platform engineering',
  'Mobile development', 'Game development', 'Blockchain / Web3',
  'UI/UX and product design', 'Open source', 'Research',
  'Startups / entrepreneurship', 'Competitive programming / problem solving',
  'Not sure yet',
];
export const GOAL_OPTIONS = [
  'Figure out what I want to pursue', 'Learn practical skills', 'Build real projects',
  'Create a strong portfolio', 'Find project teammates', 'Find a mentor',
  'Prepare for interviews', 'Find an internship', 'Find a job',
  'Explore hackathons and opportunities', 'Start something of my own',
];
export const STAGE_OPTIONS = [
  'Exploring', 'Learning fundamentals', 'Building projects',
  'Preparing for opportunities', 'Already working / interning',
];
export const TIME_OPTIONS = [
  '15 minutes a day', '30 minutes a day', 'Around 1 hour a day',
  'A few hours each week', 'My schedule changes',
];

const INTEREST_SET = new Set(INTEREST_OPTIONS);
const GOAL_SET = new Set(GOAL_OPTIONS);
const STAGE_SET = new Set(STAGE_OPTIONS);
const TIME_SET = new Set(TIME_OPTIONS);

export function cleanList(value, set, max = 6) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((v) => String(v).trim()).filter((v) => set.has(v)))].slice(0, max);
}

export function cleanStage(value, fallback = 'Exploring') {
  return STAGE_SET.has(value) ? value : fallback;
}

export function cleanTime(value, fallback = '30 minutes a day') {
  return TIME_SET.has(value) ? value : fallback;
}

// ---------- Phase-1 onboarding sets (PRD v4.0 §6) — the frontend mirrors these 1:1 ----------
export const TRACK_OPTIONS = ['Software Engineering', 'AI & ML', 'Cyber Security', 'Not sure'];
export const YEAR_OPTIONS = ['1st year', '2nd year', '3rd year', '4th year', 'Completed'];
export const DAILY_TIME_OPTIONS = ['15 minutes a day', '30 minutes a day', '45 minutes a day', '1 hour a day'];
export const PRACTICE_TIME_OPTIONS = ['Morning', 'Afternoon', 'Evening', 'Night'];
export const SELF_RATING_OPTIONS = ['Just starting', 'Know the basics', 'Can build small things', 'Nearly job-ready'];
export const ROLE_OPTIONS_BY_TRACK = {
  'Software Engineering': ['Backend developer', 'Frontend developer', 'Full-stack developer', 'QA engineer', 'DevOps engineer'],
  'AI & ML': ['AI/ML engineer', 'Data scientist', 'Data analyst', 'Data engineer'],
  'Cyber Security': ['Security analyst', 'SOC analyst', 'Penetration tester', 'Security engineer'],
  'Not sure': ['Backend developer', 'AI/ML engineer', 'Data analyst', 'Security analyst'],
};

const TRACK_SET = new Set(TRACK_OPTIONS);
const YEAR_SET = new Set(YEAR_OPTIONS);
const DAILY_SET = new Set(DAILY_TIME_OPTIONS);
const PRACTICE_SET = new Set(PRACTICE_TIME_OPTIONS);
const RATING_SET = new Set(SELF_RATING_OPTIONS);
const ROLE_SET = new Set(Object.values(ROLE_OPTIONS_BY_TRACK).flat());

export function cleanTrack(value, fallback = 'Not sure') {
  return TRACK_SET.has(value) ? value : fallback;
}
export function cleanYear(value) {
  return YEAR_SET.has(value) ? value : null;
}
export function cleanDailyTime(value) {
  return DAILY_SET.has(value) ? value : null;
}
export function cleanPracticeTime(value) {
  return PRACTICE_SET.has(value) ? value : null;
}
export function cleanSelfRating(value) {
  return RATING_SET.has(value) ? value : null;
}
// Roles are free text (the PRD keeps the question skippable, not enumerated);
// known chips stay the happy path.
export function cleanRole(value, max = 60) {
  return String(value ?? '').trim().slice(0, max) || null;
}
// Graduation year as the plain calendar year the student picks.
export function cleanGradYear(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 2024 && n <= 2036 ? n : null;
}
// The nightly reminder slot, "H:MM AM/PM" (e.g. "9:30 PM") — the time the
// student confirmed for the nightly check-in email.
export function cleanReminderTime(value) {
  const s = String(value ?? '').trim().toUpperCase();
  return /^([1-9]|1[0-2]):[0-5]\d (AM|PM)$/.test(s) ? s : null;
}
export function cleanTargetDate(value) {
  const s = String(value ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + 'T00:00:00Z');
  return Number.isNaN(d.getTime()) ? null : s;
}
// WhatsApp nudge number: optional leading +, then 8–15 digits (E.164 range).
// Anything shorter, longer, or non-numeric counts as "no number given" — the
// field is always optional and the student can clear it any time.
export function cleanPhone(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const plus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;
  return (plus ? '+' : '') + digits;
}

// Interest → the opportunity categories it maps to (for the opportunities
// matcher and the roadmap explainer). Kept small and legible.
const CATEGORY_BY_INTEREST = {
  'Frontend development': ['job', 'internship', 'hackathon'],
  'Backend development': ['job', 'internship', 'open-source'],
  'Full-stack development': ['job', 'internship', 'hackathon', 'open-source'],
  'Artificial intelligence': ['internship', 'research', 'hackathon'],
  'Machine learning': ['internship', 'research', 'competition'],
  'Data science': ['internship', 'competition', 'research'],
  Cybersecurity: ['internship', 'competition', 'workshop'],
  'Cloud engineering': ['job', 'internship', 'workshop'],
  'DevOps / Platform engineering': ['job', 'internship', 'workshop'],
  'Mobile development': ['job', 'internship', 'hackathon'],
  'Game development': ['internship', 'hackathon', 'competition'],
  'Blockchain / Web3': ['internship', 'hackathon'],
  'UI/UX and product design': ['internship', 'workshop'],
  'Open source': ['open-source', 'fellowship'],
  Research: ['research', 'fellowship'],
  'Startups / entrepreneurship': ['startup', 'fellowship', 'hackathon'],
  'Competitive programming / problem solving': ['competition', 'internship'],
  'Not sure yet': ['hackathon', 'workshop', 'open-source'],
};

const FIRST_ACTION_BY_STAGE = {
  'Exploring': { label: 'Skim three roadmap paths and mark the one that pulls you', href: 'plan' },
  'Learning fundamentals': { label: 'Do today’s Daily 15 drill', href: 'practice/daily-15' },
  'Building projects': { label: 'Ship one commit to your project', href: 'projects' },
  'Preparing for opportunities': { label: 'One timed interview question, self-graded', href: 'practice/interviews' },
  'Already working / interning': { label: 'Log one win from today’s work', href: 'projects' },
};

/** Deterministic personalization — no model, no outside data, no invented facts. */
export function deterministicProfile(profile = {}, activity = {}) {
  const interests = (profile.interests || []).filter((i) => i !== 'Not sure yet');
  const primary = interests[0] || null;
  const stage = profile.stage || 'Exploring';
  const goals = profile.goals || [];
  const direction = primary
    ? `Leaning ${primary}${interests[1] ? `, exploring ${interests[1]}` : ''} — currently ${stage.toLowerCase()}.`
    : `Exploring directions — currently ${stage.toLowerCase()}.`;

  const plan = activity.plan || null;
  const week = plan && plan.weekNumber ? plan.weekNumber : null;

  const missing = [];
  if (!primary) missing.push('Pick at least one interest so recommendations can sharpen.');
  if (!(profile.target && profile.target.role)) missing.push('Add a target role for sharper interviews and opportunities.');
  const projectsN = Number(activity.projects ?? 0);
  if (projectsN === 0) missing.push('Start one project — evidence beats claims.');

  const result = {
    directionSummary: direction,
    interestClusters: [primary, interests[1]].filter(Boolean),
    stage,
    nearTermGoals: goals.slice(0, 3),
    recommendedRoadmap: plan ? { startedAt: plan.startedAt, totalDays: plan.totalDays, weekNumber: plan.weekNumber, theme: plan.days?.[0]?.theme ?? null } : null,
    firstAction: { ...FIRST_ACTION_BY_STAGE[stage], why: week ? `You are on week ${week} of the 90-day plan.` : 'It is the smallest useful step for your stage.' },
    opportunityCategories: primary ? (CATEGORY_BY_INTEREST[primary] || []).slice(0, 3) : ['hackathon', 'internship'],
    suggestedProjects: [],
    missingInfo: missing,
    confidence: primary && goals.length ? 'medium' : 'low',
    confidenceNote: 'Derived from your onboarding answers and Quadly activity only.',
  };
  return result;
}

async function readStore() {
  try {
    return JSON.parse(await readFile(FILE, 'utf8'));
  } catch {
    return {};
  }
}

async function writeStore(doc) {
  await writeFile(FILE, JSON.stringify(doc, null, 2));
}

/** Compact, consented context object — small on purpose. */
function compactContext(profile = {}, activity = {}) {
  return {
    interests: profile.interests || [],
    goals: profile.goals || [],
    stage: profile.stage || null,
    timeCommitment: profile.timeCommitment || null,
    note: profile.note || null,
    target: profile.target || null,
    planWeek: activity.plan?.weekNumber ?? null,
    planTheme: activity.plan?.days?.[0]?.theme ?? null,
    projectsCount: Number(activity.projects ?? 0),
    interviewAttempts: Number(activity.interviewAttempts ?? 0),
    drillDays: Number(activity.drillDays ?? 0),
  };
}

/**
 * Compute (and cache) one student's personalization.
 * consentOn: profile.aiPersonalization must be true (default) for the LLM path.
 */
export async function computePersonalization(session) {
  const profile = session.account.profile || {};
  const plan = session.account.onboarded
    ? await (async () => { try { return getPlan(session.email); } catch { return null; } })()
    : null;

  // Small real activity reads — counts only. Drill days come from the
  // Practice store (the old Daily 15 attempts file is gone).
  const drills = await drillDaysFor(session.email);
  const iview = await readFileSafe(DATA_DIR + 'interview-attempts.json', {});
  const iviewMine = iview[session.email] || {};
  const projectsRaw = await readFileSafe(DATA_DIR + 'projects.json', []);
  const projectsMine = Array.isArray(projectsRaw) ? projectsRaw.filter((p) => p.email === session.email) : [];

  const activity = {
    plan,
    drillDays: drills,
    interviewAttempts: Object.keys(iviewMine).length,
    projects: projectsMine.length,
  };

  let result = deterministicProfile(profile, activity);
  let meta = { source: 'quadly-rules', usedLlm: false, at: new Date().toISOString() };

  const consentOn = profile.aiPersonalization !== false;
  if (consentOn && llmAvailable()) {
    try {
      const prompt =
        'You personalize a study plan for an Indian CSE student. Use ONLY the JSON facts given. ' +
        'Reply with ONLY minified JSON matching: {"directionSummary": string, "nearTermGoals": string[3], ' +
        '"firstAction": {"label": string, "why": string}, "missingInfo": string[], "confidenceNote": string}. ' +
        'Calm plain English. Never promise jobs or placements. Facts: ' +
        JSON.stringify(compactContext(profile, activity));
      const raw = await llmComplete(prompt);
      const parsed = JSON.parse(String(raw).replace(/^```json\s*|```$/g, '').trim());
      if (parsed && typeof parsed.directionSummary === 'string' && Array.isArray(parsed.nearTermGoals)) {
        // Merge over the deterministic base: model refines wording, rules keep
        // the factual skeleton (stage, plan, categories).
        result = {
          ...result,
          directionSummary: String(parsed.directionSummary).slice(0, 220),
          nearTermGoals: parsed.nearTermGoals.map((g) => String(g).slice(0, 80)).slice(0, 3),
          firstAction: {
            label: String(parsed.firstAction?.label || result.firstAction.label).slice(0, 120),
            why: String(parsed.firstAction?.why || result.firstAction.why).slice(0, 200),
            href: result.firstAction.href,
          },
          missingInfo: (Array.isArray(parsed.missingInfo) ? parsed.missingInfo : result.missingInfo).map((x) => String(x).slice(0, 140)).slice(0, 3),
          confidenceNote: String(parsed.confidenceNote || result.confidenceNote).slice(0, 200),
        };
        meta = { source: 'llm', usedLlm: true, at: new Date().toISOString() };
      }
    } catch {
      /* keep the deterministic result — never a dead end */
    }
  }

  // Roadmap object is stored compactly (no full plan dump).
  if (result.recommendedRoadmap === null && plan) {
    result.recommendedRoadmap = { startedAt: plan.startedAt, totalDays: plan.totalDays, weekNumber: plan.weekNumber, theme: plan.days?.[0]?.theme ?? null };
  }

  const doc = await readStore();
  doc[session.email] = { result, meta, profileUpdatedAt: profile.updatedAt || null, planUpdatedAt: plan?.startedAt ?? null };
  await writeStore(doc);
  return { ...doc[session.email] };
}

export async function storedPersonalization(email) {
  const doc = await readStore();
  return doc[email] || null;
}

async function readFileSafe(path, fallback) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return fallback;
  }
}
