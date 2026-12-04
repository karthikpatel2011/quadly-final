// GET /api/waitlist/admin/export.csv — password-guarded CSV of every member.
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
    const rows = [['join_number', 'position', 'name', 'email', 'college', 'grad_year', 'branch', 'interest', 'referral_code', 'referred_by', 'referrals', 'created_at']];
    entries.forEach((e, i) => {
      rows.push([e.join_number, i + 1, e.name, e.email, e.college, e.grad_year, e.branch, e.interest, e.referral_code, e.referred_by || '', e.referrals || 0, e.created_at]);
    });
    const csv = rows.map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="quadly-waitlist.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: 'Could not export.' });
  }
};
