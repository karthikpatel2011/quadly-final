// GET /api/health — the frontend's pre-launch gate reads this.
// WAITLIST_ONLY comes from the Vercel env; default true (fail closed).
module.exports = (req, res) => {
  res.json({
    status: 'ok',
    service: 'quadly',
    waitlistOnly: process.env.WAITLIST_ONLY !== 'false',
  });
};
