/* Cloud misconfigurations — teach → guide → quiz.
   First the settings show themselves, then the three sinkers,
   and only then the questions. */

export default {
  screens: [
    // TEACH — ownership shows itself, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: 'Locked by default' },
        { m: 'database', x: 2, name: 'db', label: 'Yours to lock' },
      ],
      line: 'Breaches are config mistakes.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: 'Locked by default' },
        { m: 'database', x: 2, name: 'db', label: 'Yours to lock' },
      ],
      line: 'Your settings opened the door.',
      act: { kind: 'point', pick: 'db', hint: 'Tap the glowing database.' },
    },
    // QUIZ — on the line just shown
    {
      v: 'choose',
      options: ['brute-force attacks', 'zero-day malware', 'config mistakes'],
      ok: 2,
      line: 'Most cloud breaches are…',
    },
    // TEACH — the three sinkers get names
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'database', x: -2, name: 'db', label: 'Public bucket — leak' },
        { m: 'laptop', x: 0, name: 'laptop', label: 'Admin for everyone' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'Open port — exposed' },
      ],
      line: 'Three settings sink clouds.',
    },
    // QUIZ
    {
      v: 'match',
      pairs: [['public bucket', 'data leak'], ['admin for everyone', 'over-permissive'], ['open port', 'exposed']],
      line: 'Match each setting to its damage.',
    },
    // TEACH + GUIDE — the fix, pointed
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your scanner' },
        { m: 'database', x: 2, name: 'db', label: 'Your config' },
      ],
      line: 'Scan yourself before attackers do.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing scanner.' },
    },
    // QUIZ
    {
      v: 'choose',
      options: ['waiting for auditors', 'scanning your own config', 'blaming the provider'],
      ok: 1,
      line: 'You find misconfigs by…',
    },
  ],
};
