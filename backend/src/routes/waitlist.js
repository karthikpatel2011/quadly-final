// The pre-launch waitlist — the only public surface while WAITLIST_ONLY is
// true (see src/app.js). Public: count + join. Secret-ish: the admin list,
// guarded by WAITLIST_ADMIN_PASSWORD from backend/.env.
import { Router } from 'express';
import { z } from 'zod';
import { addEntry, count, effectivePosition, findByEmail, listEntries } from '../lib/waitlist.js';

const router = Router();

const BRANCHES = ['CSE', 'IT', 'AI', 'Cybersecurity', 'Other'];
const INTERESTS = ['Software', 'Cybersecurity', 'AI'];

// Email-only join (pre-launch): the rest stays optional so the old admin
// columns keep working, but the student only ever types one thing.
const JoinSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('That email doesn’t look right.')
    .max(160),
  name: z.string().trim().max(80).optional().default(''),
  college: z.string().trim().max(120).optional().default(''),
  gradYear: z.coerce.number().int().min(2020).max(2040).optional().default(0),
  branch: z.string().max(40).optional().default('Other'),
  interest: z.string().max(40).optional().default(''),
  ref: z.string().trim().max(24).optional().default(''),
  company_website: z.string().optional().default(''), // honeypot — humans never fill this
});

// Simple sliding-window rate limit per IP: 5 signups / 10 minutes.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const hitsByIp = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hitsByIp.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) return true;
  recent.push(now);
  hitsByIp.set(ip, recent);
  return false;
}

function adminPasswordOk(req) {
  const expected = process.env.WAITLIST_ADMIN_PASSWORD || '';
  return Boolean(expected) && req.get('x-admin-password') === expected;
}

// Live count for the landing page.
router.get('/count', async (_req, res) => {
  res.json({ count: await count() });
});

router.post('/', async (req, res) => {
  if (rateLimited(req.ip || req.socket?.remoteAddress || 'unknown')) {
    return res.status(429).json({ error: 'Too many signups from this network. Try again in a few minutes.' });
  }

  // Honeypot: bots fill hidden fields. Answer success so they stop retrying,
  // but save nothing.
  if (String(req.body?.company_website || '').trim() !== '') {
    return res.json({ ok: true, joinNumber: 0, referralCode: '' });
  }

  const parsed = JoinSchema.safeParse(req.body || {});
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return res.status(400).json({ error: issue?.message || 'Please check the form and try again.' });
  }

  const existing = await findByEmail(parsed.data.email);
  if (existing) {
    return res.status(409).json({ error: 'You’re already on the list — your invite is coming. 🎉' });
  }

  const entry = await addEntry(parsed.data);
  const entries = await listEntries();
  // listEntries() re-reads the file, so match the fresh row by join number
  const fresh = entries.find((e) => e.joinNumber === entry.joinNumber) || entry;
  res.status(201).json({
    ok: true,
    joinNumber: entry.joinNumber,
    referralCode: entry.referralCode,
    position: effectivePosition(fresh, entries),
    total: entries.length,
  });
});

// ---- admin (password from backend/.env WAITLIST_ADMIN_PASSWORD) ----

router.post('/admin/login', (req, res) => {
  if (!adminPasswordOk(req)) return res.status(401).json({ error: 'Wrong password.' });
  res.json({ ok: true });
});

router.get('/admin/entries', async (req, res) => {
  if (!adminPasswordOk(req)) return res.status(401).json({ error: 'Wrong password.' });
  const entries = await listEntries();
  const rows = entries.map((e) => ({ ...e, position: effectivePosition(e, entries) }));
  res.json({
    count: entries.length,
    referrals: entries.reduce((n, e) => n + (e.referrals || 0), 0),
    entries: rows,
  });
});

router.get('/admin/export.csv', async (req, res) => {
  if (!adminPasswordOk(req)) return res.status(401).json({ error: 'Wrong password.' });
  const entries = await listEntries();
  const cols = ['join_number', 'position', 'name', 'email', 'college', 'grad_year', 'branch', 'interest', 'referral_code', 'referred_by', 'referrals', 'created_at'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [cols.join(',')];
  for (const e of entries) {
    lines.push(
      [e.joinNumber, effectivePosition(e, entries), e.name, e.email, e.college, e.gradYear, e.branch, e.interest, e.referralCode, e.referredBy, e.referrals || 0, e.createdAt]
        .map(esc)
        .join(','),
    );
  }
  const date = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="quadly-waitlist-${date}.csv"`);
  res.send(lines.join('\n'));
});

export default router;
