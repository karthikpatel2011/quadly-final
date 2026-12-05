// Shared Supabase REST helpers + validation for the waitlist functions.
// Runs on Vercel's Node runtime — fetch is built in, zero dependencies.
// Secrets come from Vercel env: SUPABASE_URL, SUPABASE_SECRET_KEY.

const URL = process.env.SUPABASE_URL || '';
const KEY = process.env.SUPABASE_SECRET_KEY || '';

const HEADERS = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  'Content-Type': 'application/json',
};

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

async function sb(path, options = {}) {
  const { headers: extra, ...rest } = options;
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    ...rest,
    headers: { ...HEADERS, ...(extra || {}) }, // merge — never drop the auth
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`supabase ${res.status}: ${text.slice(0, 200)}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : [];
}

async function findByEmail(email) {
  const rows = await sb(`waitlist?email=eq.${encodeURIComponent(norm(email))}&limit=1`);
  return rows[0] || null;
}

async function findByCode(code) {
  const rows = await sb(`waitlist?referral_code=eq.${encodeURIComponent(String(code).toUpperCase())}&limit=1`);
  return rows[0] || null;
}

// Live member count — Supabase returns it in the Content-Range header.
async function countExact() {
  const res = await fetch(`${URL}/rest/v1/waitlist?select=join_number`, {
    method: 'HEAD',
    headers: { ...HEADERS, Prefer: 'count=exact' },
  });
  const m = /\/(\d+)\s*$/.exec(res.headers.get('content-range') || '');
  return m ? Number(m[1]) : 0;
}

function makeReferralCode(name) {
  const first = (String(name || '').trim().split(/\s+/)[0] || 'student')
    .replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${first || 'STUDENT'}-${suffix}`;
}

// Effective position: referrals float you up, ties break by join number.
async function positionOf(joinNumber, referrals) {
  const better = await sb(
    `waitlist?select=join_number&or=(referrals.gt.${referrals},and(referrals.eq.${referrals},join_number.lt.${joinNumber}))`,
  );
  return (Array.isArray(better) ? better.length : 0) + 1;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

module.exports = { sb, HEADERS, norm, findByEmail, findByCode, countExact, makeReferralCode, positionOf, EMAIL_RE, URL, KEY };
