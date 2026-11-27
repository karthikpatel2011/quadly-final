// College outreach campaign. The college lists are curated research
// documents in backend/data/outreach/colleges-*.json — one file per
// region, each entry carrying the college's own published contact
// address. Sends go out in small batches under a per-day cap, and every
// attempt lands in backend/data/outreach/sent-log.json; the log, not the
// caller, decides who gets mailed: a college with a successful send is
// never mailed again, a same-day failure is retried only the next day,
// and an address that failed three times is dropped for good. The
// campaign itself is finite — 200 successful sends, then it stops.

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { deliverMail, smtpReady } from './mailer.js';

const DATA_DIR = fileURLToPath(new URL('../../data/outreach/', import.meta.url));
const SENT_LOG = 'sent-log.json';
const EMAIL_OK = /^\S+@\S+\.\S+$/;

// Cold-outreach volumes stay far below Gmail SMTP's ~500/day ceiling so
// the reputation of the hello@quadly.in sender survives the campaign.
const DAILY_CAP = 120;
// The campaign is a one-shot launch list, not a drip machine: 200 mails
// total, then the sender refuses to send another — ever.
const MAX_TOTAL_SENDS = 200;
const BATCH_HARD_MAX = 60;

async function readJSON(file, fallback) {
  try {
    return JSON.parse(await readFile(DATA_DIR + file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function writeJSON(file, data) {
  await writeFile(DATA_DIR + file, JSON.stringify(data, null, 2));
}

// Campaign send order: the launch list starts with Visakhapatnam, then
// Hyderabad, then the rest of Telangana (set by the user, 2026-11-25).
// Unknown region files sort after these, alphabetically between themselves.
const REGION_ORDER = { visakhapatnam: 0, hyderabad: 1, telangana: 2 };
const regionOf = (file) => file.replace(/^colleges-/, '').replace(/\.json$/, '');

// Merge every colleges-*.json document, keeping only entries with a
// usable published email and deduping case-insensitively — one mail per
// address, even when two lists mention the same college.
export async function loadColleges() {
  let files = [];
  try {
    files = (await readdir(DATA_DIR))
      .filter((f) => /^colleges-.*\.json$/.test(f))
      .sort((a, b) =>
        ((REGION_ORDER[regionOf(a)] ?? 99) - (REGION_ORDER[regionOf(b)] ?? 99))
        || a.localeCompare(b));
  } catch {
    return [];
  }

  const seen = new Set();
  const colleges = [];
  for (const file of files) {
    let rows = [];
    try {
      rows = JSON.parse(await readFile(DATA_DIR + file, 'utf8'));
    } catch {
      continue; // a half-written research file is skipped, not fatal
    }
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      const email = String(row?.email || '').trim().toLowerCase();
      const name = String(row?.name || '').trim();
      if (!name || !EMAIL_OK.test(email) || seen.has(email)) continue;
      seen.add(email);
      colleges.push({
        name,
        city: String(row?.city || '').trim() || null,
        type: String(row?.type || 'other').trim() || 'other',
        website: String(row?.website || '').trim() || null,
        email,
        phone: String(row?.phone || '').trim() || null,
        region: file.replace(/^colleges-/, '').replace(/\.json$/, ''),
      });
    }
  }
  return colleges;
}

// One plain-text template, personalized per college. No HTML, no tracking
// pixels — cold mail from an address you want to keep lands better plain.
// The pitch leads with the workspace (learn by doing) and the recorded
// video mock interview loop: watch yourself back, see exactly where the
// fear shows, get told how to fix it.
export function composeCollegeEmail(college) {
  const city = college.city ? `, ${college.city}` : '';
  return {
    subject: `A free pilot of Quadly's placement workspace for ${college.name} students`,
    body: `Hello ${college.name} placement team,

Placement prep usually means lectures and PDFs. Quadly (quadly.in) gives students a workspace instead: they learn by actually doing the job — a simulated first job with real tickets, standups and deadlines — so the workplace is familiar before their first day, not after.

The same workspace runs their mock interviews. Students record a video of themselves answering real interview questions, watch it back, and we point to the exact moments where their fear shows — the hesitation, the filler words, the answers that go quiet — with specific coaching on how to overcome each one. Interviews stop being scary somewhere around the tenth rep; our job is to make sure the tenth rep happens before placement season.

We are onboarding colleges in Andhra Pradesh and Telangana and would like to offer ${college.name} a free pilot for your final-year students. Your placement cell sees who is practicing and which skills they are building; your students get the workspace at no cost.

If that sounds useful, just reply to this email and we will set your college up. A 15-minute call works too — we can walk you through the workspace live.

Warm regards,
The Quadly team
hello@quadly.in · quadly.in

This is a one-time note to your college's published contact address${city}. Reply "stop" and we will not email again.
`,
  };
}

function todayPrefix() {
  return new Date().toISOString().slice(0, 10);
}

// Everything the admin campaign view needs: per-college send status,
// progress counts, and a preview of the exact next email that would go out.
export async function outreachStatus() {
  const colleges = await loadColleges();
  const log = await readJSON(SENT_LOG, []);

  const latestByEmail = new Map();
  for (const entry of log) {
    const key = String(entry?.email || '').toLowerCase();
    const prev = latestByEmail.get(key);
    if (!prev || String(entry.at || '') >= String(prev.at || '')) latestByEmail.set(key, entry);
  }

  const rows = colleges.map((college) => {
    const entry = latestByEmail.get(college.email);
    return {
      ...college,
      status: entry?.status || 'pending',
      lastAt: entry?.at || null,
      error: entry?.error || null,
    };
  });

  const sentToday = log.filter((e) => e.status === 'sent' && String(e.at || '').startsWith(todayPrefix())).length;
  const counts = {
    colleges: rows.length,
    sent: rows.filter((r) => r.status === 'sent').length,
    failed: rows.filter((r) => r.status === 'failed').length,
    pending: rows.filter((r) => r.status === 'pending').length,
    sentToday,
    dailyCap: DAILY_CAP,
    campaignCap: MAX_TOTAL_SENDS,
  };

  const next = rows.find((r) => r.status === 'pending');
  return {
    ok: true,
    smtpReady: smtpReady(),
    counts,
    colleges: rows,
    nextEmail: next ? { to: next.email, ...composeCollegeEmail(next) } : null,
  };
}

async function runBatch({ limit }) {
  if (!smtpReady()) {
    return { ok: false, error: 'SMTP is not configured yet — set SMTP_HOST, SMTP_USER and SMTP_PASS in backend/.env before sending the campaign.' };
  }

  const batch = Math.max(1, Math.min(Number(limit) || 40, BATCH_HARD_MAX));
  const colleges = await loadColleges();
  const log = await readJSON(SENT_LOG, []);

  const today = todayPrefix();
  const alreadySent = new Set(log.filter((e) => e.status === 'sent').map((e) => String(e?.email || '').toLowerCase()));
  const failedToday = new Set(log.filter((e) => e.status === 'failed' && String(e?.at || '').startsWith(today)).map((e) => String(e?.email || '').toLowerCase()));
  const sentToday = log.filter((e) => e.status === 'sent' && String(e?.at || '').startsWith(today)).length;
  const sentTotal = log.filter((e) => e.status === 'sent').length;
  // Bounce hygiene: an address that has failed three times is dead —
  // hammering it again only feeds the sender's spam profile, so it is
  // dropped from the campaign for good.
  const failCount = new Map();
  for (const e of log) {
    if (e.status !== 'failed') continue;
    const key = String(e?.email || '').toLowerCase();
    failCount.set(key, (failCount.get(key) || 0) + 1);
  }
  const allowance = Math.min(batch, DAILY_CAP - sentToday, MAX_TOTAL_SENDS - sentTotal);

  if (allowance <= 0) {
    const reason = sentTotal >= MAX_TOTAL_SENDS
      ? `Campaign total reached — ${MAX_TOTAL_SENDS} mails sent, the sender stops for good.`
      : sentToday >= DAILY_CAP
        ? `Daily cap reached — ${DAILY_CAP} already sent today.`
        : 'No pending colleges to mail.';
    return {
      ok: true,
      attempted: 0,
      sent: 0,
      failed: 0,
      reason,
    };
  }

  const results = [];
  for (const college of colleges) {
    if (results.length >= allowance) break;
    if (
      alreadySent.has(college.email)
      || failedToday.has(college.email)
      || (failCount.get(college.email) || 0) >= 3
    ) continue;

    const { subject, body } = composeCollegeEmail(college);
    const delivery = await deliverMail({ to: college.email, subject, body });
    const entry = {
      id: `out_${Date.now().toString(36)}_${results.length}`,
      college: college.name,
      city: college.city,
      region: college.region,
      email: college.email,
      subject,
      status: delivery.status,
      provider: delivery.provider,
      error: delivery.error || null,
      at: new Date().toISOString(),
    };
    log.push(entry);
    results.push(entry);
  }

  await writeJSON(SENT_LOG, log);

  return {
    ok: true,
    attempted: results.length,
    sent: results.filter((r) => r.status === 'sent').length,
    failed: results.filter((r) => r.status === 'failed').length,
    results: results.map(({ college, email, status, error, at }) => ({ college, email, status, error, at })),
  };
}

// Batches are serialized in-process: two admin clicks can never race the
// read-send-write cycle over the sent log and double-mail a college.
let chain = Promise.resolve();
export function sendOutreachBatch({ limit } = {}) {
  const run = chain.then(() => runBatch({ limit }));
  chain = run.catch(() => {});
  return run;
}
