// Waitlist storage — one JSON document, same pattern as the other runtime
// docs in backend/data/ (accounts.json, careers.json, …). The Supabase
// migration later moves this table onto Postgres; the shape below is the
// schema that table will carry.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DATA_FILE = fileURLToPath(new URL('../../data/waitlist.json', import.meta.url));

// { version: 1, entries: [{ joinNumber, name, email, college, gradYear, branch,
//   interest, referralCode, referredBy, referrals, createdAt }] }

export async function listEntries() {
  try {
    const doc = JSON.parse(await readFile(DATA_FILE, 'utf8'));
    return Array.isArray(doc.entries) ? doc.entries : [];
  } catch {
    return [];
  }
}

async function saveEntries(entries) {
  // write-then-rename so a crash mid-write never truncates the document
  const tmp = DATA_FILE + '.tmp';
  await writeFile(tmp, JSON.stringify({ version: 1, entries }, null, 2));
  await rename(tmp, DATA_FILE);
}

export async function findByEmail(email) {
  const needle = String(email || '').trim().toLowerCase();
  const entries = await listEntries();
  return entries.find((e) => e.email === needle) || null;
}

export async function count() {
  return (await listEntries()).length;
}

function makeReferralCode(name) {
  const first = (String(name || '').trim().split(/\s+/)[0] || 'student')
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 8)
    .toUpperCase();
  const suffix = randomBytes(3).toString('hex').toUpperCase();
  return `${first || 'STUDENT'}-${suffix}`;
}

export async function addEntry(fields) {
  const entries = await listEntries();
  let referralCode = makeReferralCode(fields.name);
  const taken = new Set(entries.map((e) => e.referralCode));
  while (taken.has(referralCode)) referralCode = makeReferralCode(fields.name);

  // "Moves the referrer up the list": every signup through a link bumps the
  // referrer's referral count, which lifts their effective position.
  let referredBy = '';
  if (fields.ref) {
    const referrer = entries.find((e) => e.referralCode === fields.ref);
    if (referrer) {
      referredBy = referrer.referralCode;
      referrer.referrals = (referrer.referrals || 0) + 1;
    }
  }

  const entry = {
    joinNumber: entries.length + 1,
    name: fields.name,
    email: fields.email,
    college: fields.college,
    gradYear: fields.gradYear,
    branch: fields.branch,
    interest: fields.interest,
    referralCode,
    referredBy,
    referrals: 0,
    createdAt: new Date().toISOString(),
  };
  entries.push(entry);
  await saveEntries(entries);
  return entry;
}

// Effective position: the list order, with each referral moving you up.
export function effectivePosition(entry, entries) {
  const rank = [...entries].sort(
    (a, b) => (b.referrals || 0) - (a.referrals || 0) || a.joinNumber - b.joinNumber,
  );
  return rank.indexOf(entry) + 1;
}
