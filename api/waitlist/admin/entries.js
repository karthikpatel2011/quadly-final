// GET /api/waitlist/admin/entries — password-guarded list for the admin page.
const { sb, HEADERS } = require('../../../_lib/waitlist-db');

module.exports = async (req, res) => {
  const expected = process.env.WAITLIST_ADMIN_PASSWORD || '';
  if (!expected || req.headers['x-admin-password'] !== expected) {
    return res.status(401).json({ error: 'Wrong admin password.' });
  }
  try {
    const entries = await sb(
      'waitlist?select=join_number,name,email,college,grad_year,branch,interest,referral_code,referred_by,referrals,created_at&order=referrals.desc,join_number.asc',
    );
    res.json({ ok: true, entries });
  } catch (err) {
    res.status(500).json({ error: 'Could not load the entries.' });
  }
};
