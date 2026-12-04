// GET /api/waitlist/count — the live member count for the landing page.
const { countExact } = require('../_lib/waitlist-db');

module.exports = async (req, res) => {
  try {
    res.json({ count: await countExact() });
  } catch (err) {
    res.status(500).json({ error: 'Count failed — try again in a moment.' });
  }
};
