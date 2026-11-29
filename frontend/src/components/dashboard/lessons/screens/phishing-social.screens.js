/* Phishing and social engineering — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker' },
        { m: 'laptop', x: 1.8, name: 'laptop' },
      ],
      line: 'Hacking the human is cheapest.',
      act: { kind: 'tap3d', pick: 'attacker', hint: 'Tap the one doing the hacking.' },
    },
    {
      v: 'choose',
      options: ['Urgency and a lookalike domain', 'Bad grammar only', 'A slow reply'],
      ok: 0,
      line: "Your 'bank' email expires in 2 hours. The tells?",
    },
    {
      v: 'match',
      pairs: [
        ['Smishing', 'SMS'],
        ['Vishing', 'Voice call'],
        ['Phishing', 'Email'],
      ],
      line: 'Same trick, different doorway.',
    },
    {
      v: 'choose',
      options: ['Click faster than attackers', 'Check the domain carefully', 'Trust the padlock'],
      ok: 1,
      line: 'Before clicking any link, you…',
    },
    {
      v: 'type',
      accept: ['kyc', 'kyc update', 'kyc expired', 'update kyc'],
      line: 'One word in every Indian scam SMS — type it.',
    },
    {
      v: 'stage',
      models: [
        { m: 'phone', x: -1.4, name: 'phone' },
        { m: 'pc-tower', x: 1.4, name: 'pc' },
      ],
      line: "'You received ₹1, enter PIN to accept.'",
      act: { kind: 'tap3d', pick: 'phone', hint: 'Tap where the scam lands.' },
    },
    {
      v: 'choose',
      options: ['Send money fast', 'Share your OTP', 'Call him back yourself'],
      ok: 2,
      line: "Dad gets a 'son in hospital' call. First move?",
    },
  ],
};
