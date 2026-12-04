// POST /api/waitlist/admin/login — the admin page's unlock check.
// The password comes from the Vercel env WAITLIST_ADMIN_PASSWORD.
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only.' });
  const expected = process.env.WAITLIST_ADMIN_PASSWORD || '';
  if (!expected || req.body?.password !== expected) {
    return res.status(401).json({ error: 'Wrong admin password.' });
  }
  res.json({ ok: true });
};
