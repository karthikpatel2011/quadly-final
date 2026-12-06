// The nightly incident store: one sample incident JSON per incident, and a
// per-student "night" state that records tabs opened, clues viewed, AI
// usage, applies, check runs, and the locked result. Hidden checks and the
// solution live ONLY in the incident file — nothing below ever returns them
// to the browser.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DATA_DIR = fileURLToPath(new URL('../../data/', import.meta.url));
const INCIDENTS_DIR = path.join(DATA_DIR, 'incidents');
const NIGHTS_FILE = path.join(DATA_DIR, 'incident-nights.json');

export const AI_MESSAGE_CAP = 30;
export const AI_TOKEN_CAP = 60000; // per night, estimated (chars/4 + overhead)

// The night boundary is IST — the 8 PM ritual is an Indian-school product.
export function istDate(d = new Date()) {
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

async function readNights() {
  try {
    return JSON.parse(await readFile(NIGHTS_FILE, 'utf8'));
  } catch {
    return { nights: {} };
  }
}

async function writeNights(doc) {
  const tmp = NIGHTS_FILE + '.tmp';
  await writeFile(tmp, JSON.stringify(doc, null, 2));
  await rename(tmp, NIGHTS_FILE);
}

export async function readIncident(id) {
  try {
    return JSON.parse(await readFile(path.join(INCIDENTS_DIR, `${id}.json`), 'utf8'));
  } catch {
    return null;
  }
}

// Tonight's incident id — the nightly rotation picks one per IST date; with
// one sample incident the rotation is that incident until more exist.
export function tonightIncidentId(date = istDate()) {
  const ids = ['charged-twice'];
  let h = 0;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ids[h % ids.length];
}

// The student's night: created on first fetch, reset when the IST date
// rolls over. The clock starts on the first fetch, not at 8 PM sharp —
// students who log in late still get their full window.
export async function getNight(email) {
  const doc = await readNights();
  const date = istDate();
  const key = `${String(email || '').toLowerCase()}|${date}`;
  let night = doc.nights[key];

  if (!night) {
    const incidentId = tonightIncidentId(date);
    const incident = await readIncident(incidentId);
    if (!incident) return null;
    const startedAt = new Date().toISOString();
    night = {
      email: String(email || '').toLowerCase(),
      date,
      incidentId,
      startedAt,
      closesAt: new Date(Date.parse(startedAt) + (incident.closesMinutes || 60) * 60000).toISOString(),
      openedTabs: {},
      viewedClues: {},
      ai: { used: 0, tokensEst: 0 },
      appliedFiles: {},
      events: [],
      checkRuns: 0,
      locked: false,
      autoSubmitted: false,
      result: null,
    };
    doc.nights[key] = night;
    await writeNights(doc);
  }

  // The window ended with no submission — auto-submit the current fix.
  if (!night.locked && Date.now() > Date.parse(night.closesAt)) {
    const incident = await readIncident(night.incidentId);
    if (incident) {
      night.result = grade(incident, night, true);
      night.autoSubmitted = true;
      night.locked = true;
      const redoc = await readNights();
      redoc.nights[`${night.email}|${night.date}`] = night;
      await writeNights(redoc);
    }
  }

  return night;
}

async function saveNight(night) {
  const doc = await readNights();
  doc.nights[`${night.email}|${night.date}`] = night;
  await writeNights(doc);
}

export function sanitize(incident) {
  const { hiddenChecks, solution, ...safe } = incident;
  return safe;
}

// The student's current copy of the files: their applied edits, or the
// incident's originals for anything untouched.
export function currentFiles(incident, night) {
  const out = {};
  for (const [p, f] of Object.entries(incident.files.contents)) {
    out[p] = night.appliedFiles[p] ?? f.code;
  }
  return out;
}

export function recordEvents(night, events = []) {
  const now = Date.now();
  for (const e of events) {
    const at = new Date(now + (e.offsetMs || 0)).toISOString();
    if (e.kind === 'tab' && e.id) night.openedTabs[e.id] = night.openedTabs[e.id] || at;
    if (e.kind === 'clue' && e.id) night.viewedClues[e.id] = night.viewedClues[e.id] || at;
    night.events.push({ at, kind: e.kind, id: e.id || null });
  }
  if (night.events.length > 400) night.events = night.events.slice(-400);
  return saveNight(night);
}

// Apply the student's proposed change to THEIR copy of one file.
export async function applyChange(night, file, content) {
  const incident = await readIncident(night.incidentId);
  if (!incident || !incident.files.contents[file]) return { ok: false, error: 'Unknown file.' };
  if (typeof content !== 'string' || content.length > 20000) return { ok: false, error: 'That change doesn’t look like a file.' };
  night.appliedFiles[file] = content;
  night.events.push({ at: new Date().toISOString(), kind: 'apply', id: file });
  await saveNight(night);
  return { ok: true };
}

// Checks are plain assertions on the student's copy — the "sandbox" for now
// is the server process; content assertions cannot execute student code.
export function runChecks(incident, night, which = 'visible') {
  const files = currentFiles(incident, night);
  const checks = which === 'hidden' ? incident.hiddenChecks || [] : incident.visibleChecks || [];
  return checks.map((c) => {
    const content = files[c.file] ?? '';
    let pass = false;
    if (c.type === 'contains') pass = content.includes(c.must);
    else if (c.type === 'notContains') pass = !content.includes(c.must);
    else if (c.type === 'regex') pass = new RegExp(c.pattern).test(content);
    return { id: c.id, name: c.name, pass };
  });
}

// Grade = the hidden checks. Visible checks are practice; these decide.
export function grade(incident, night, auto = false) {
  const hidden = runChecks(incident, night, 'hidden');
  const passed = hidden.filter((c) => c.pass).length;
  return {
    at: new Date().toISOString(),
    auto,
    incidentId: night.incidentId,
    title: incident.title,
    severity: incident.severity,
    checks: hidden,
    score: passed,
    of: hidden.length,
    passed: passed === hidden.length,
    aiUsed: night.ai.used,
    tabsOpened: Object.keys(night.openedTabs).length,
    cluesViewed: Object.keys(night.viewedClues).length,
  };
}

export async function submitNight(night, { auto = false } = {}) {
  if (night.locked) return { ok: true, result: night.result, alreadyLocked: true };
  const incident = await readIncident(night.incidentId);
  if (!incident) return { ok: false, error: 'The incident is missing.' };
  night.result = grade(incident, night, auto);
  night.locked = true;
  night.autoSubmitted = auto;
  night.events.push({ at: night.result.at, kind: 'submit', id: auto ? 'auto' : 'manual' });
  await saveNight(night);
  return { ok: true, result: night.result };
}

// ---- AI budget ----

export function aiBudget(night) {
  return {
    used: night.ai.used,
    cap: AI_MESSAGE_CAP,
    tokensEst: night.ai.tokensEst,
    tokenCap: AI_TOKEN_CAP,
    remaining: Math.max(0, AI_MESSAGE_CAP - night.ai.used),
    exhausted: night.ai.used >= AI_MESSAGE_CAP || night.ai.tokensEst >= AI_TOKEN_CAP,
  };
}

export async function chargeAi(night, message, replyChars) {
  night.ai.used += 1;
  night.ai.tokensEst += Math.ceil((String(message || '').length + replyChars) / 4) + 600;
  night.events.push({ at: new Date().toISOString(), kind: 'ai', id: 'chat' });
  await saveNight(night);
  return aiBudget(night);
}
