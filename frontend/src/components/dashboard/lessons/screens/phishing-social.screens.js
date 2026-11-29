/* Phishing and social engineering — teach → guide → quiz.
   First the attacker and the target talk (show), the phish lands (show),
   then the tells and the doorways — and only then the questions. */

export default {
  screens: [
    // TEACH — show attacker facing target, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'atk', label: 'The attacker' },
        { m: 'laptop', x: 2, name: 'laptop', label: 'The target' },
      ],
      line: 'The cheapest way in is a lie.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'atk', label: 'The attacker' },
        { m: 'laptop', x: 2, name: 'laptop', label: 'The target' },
      ],
      line: 'No zero-days. Just a convincing story.',
      act: { kind: 'point', pick: 'atk', hint: 'Tap the glowing attacker.' },
    },
    // TEACH — the phish lands, urgency and a lookalike domain
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -1.6, name: 'laptop', label: 'secure-bank-verify.xyz' },
        { m: 'pc-tower', x: 1.6, name: 'pc', label: 'Your inbox' },
      ],
      line: "'Your bank KYC expires today. Click now.'",
    },
    // QUIZ — on the tells just shown
    {
      v: 'choose',
      options: ['Urgency and a lookalike domain', 'Bad grammar only', 'A slow reply'],
      ok: 0,
      line: 'Two tells hide in that message.',
    },
    // QUIZ — on the word just shown
    {
      v: 'type',
      accept: ['kyc', 'kyc update', 'kyc expired', 'update kyc'],
      line: 'One word in every Indian scam SMS. Type it.',
    },
    // QUIZ
    {
      v: 'match',
      pairs: [
        ['Smishing', 'SMS'],
        ['Vishing', 'Voice call'],
        ['Phishing', 'Email'],
      ],
      line: 'Same trick, different doorway.',
    },
    // GUIDE — the scam lands on the phone
    {
      v: 'stage',
      models: [
        { m: 'phone', x: -1.4, name: 'phone', label: '₹1 received' },
        { m: 'pc-tower', x: 1.6, name: 'pc', label: 'Your parent' },
      ],
      line: "'You received ₹1. Enter PIN to accept.'",
      act: { kind: 'point', pick: 'phone', hint: 'Tap the glowing phone.' },
    },
    // QUIZ
    {
      v: 'choose',
      options: ['Click faster than attackers', 'Check the domain carefully', 'Trust the padlock'],
      ok: 1,
      line: 'Before clicking any link, you…',
    },
    // REMEMBER — the human drill
    {
      v: 'choose',
      options: ['Send money fast', 'Share your OTP', 'Call him back yourself'],
      ok: 2,
      line: "Dad gets a 'son in hospital' call. First move?",
    },
  ],
};
