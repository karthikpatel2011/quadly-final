// POST /api/waitlist — the join. Email-only on the wire; every answer is
// validated and stored server-side (Supabase). Honeypot + duplicate
// handling + referral bump included.
const { sb, HEADERS, norm, findByEmail, findByCode, countExact, makeReferralCode, positionOf, EMAIL_RE } = require('../_lib/waitlist-db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only.' });

  // honeypot: bots fill hidden fields — answer success so they stop, save nothing
  if (String(req.body?.company_website || '').trim() !== '') {
    return res.json({ ok: true, joinNumber: 0, referralCode: '' });
  }

  const email = norm(req.body?.email);
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'That email doesn’t look right.' });

  try {
    if (await findByEmail(email)) {
      return res.status(409).json({ error: 'You’re already on the list — your invite is coming. 🎉' });
    }

    const ref = String(req.body?.ref || '').trim().toUpperCase();
    const referrer = ref ? await findByCode(ref) : null;

    // a referral code (NAME-HEX); retry on the rare collision
    let referralCode = '';
    for (let i = 0; i < 5; i++) {
      const first = 'student';
      referralCode = makeReferralCode(first).split('-')[0] + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      if (!(await findByCode(referralCode))) break;
    }

    const inserted = await sb('waitlist', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        name: String(req.body?.name || '').trim().slice(0, 80),
        email,
        college: String(req.body?.college || '').trim().slice(0, 120),
        grad_year: Number(req.body?.gradYear) || 0,
        branch: String(req.body?.branch || 'Other').slice(0, 40),
        interest: String(req.body?.interest || '').slice(0, 40),
        referral_code: referralCode,
        referred_by: referrer ? referrer.referralCode : '',
      }),
    });
    const entry = Array.isArray(inserted) ? inserted[0] : inserted;

    // every signup through an invite bumps the referrer up the list
    if (referrer) {
      await sb('waitlist?id=eq.' + referrer.id, {
        method: 'PATCH',
        body: JSON.stringify({ referrals: (referrer.referrals || 0) + 1 }),
      });
    }

    const total = await countExact();
    const position = await positionOf(entry.join_number, 0);
    res.status(201).json({
      ok: true,
      joinNumber: entry.join_number,
      referralCode: entry.referral_code,
      position,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not join — try again in a moment.' });
  }
};
