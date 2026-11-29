/* CIA triad — teach → guide → quiz.
   First the vault and its three promises (show), the letters (guide),
   then one attacker, many attacks — and only then the questions. */

export default {
  screens: [
    // TEACH — show the vault, no failing possible
    {
      v: 'stage',
      models: [
        { m: 'database', x: 0, name: 'db', label: 'Secret data' },
      ],
      line: 'Every company keeps three promises.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      models: [
        { m: 'database', x: 0, name: 'db', label: 'Secret data' },
      ],
      line: 'Keep data secret, correct, and up.',
      act: { kind: 'point', pick: 'db', hint: 'Tap the glowing vault.' },
    },
    // QUIZ — on the ideas just shown
    {
      v: 'match',
      pairs: [['C', 'Confidentiality'], ['I', 'Integrity'], ['A', 'Availability']],
      line: 'Match each letter to its promise.',
    },
    // TEACH + GUIDE — one attacker, many attacks
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'atk', label: 'One laptop, many attacks' },
        { m: 'server', x: 2, name: 'srv', label: 'The target' },
      ],
      line: 'One laptop can knock a million doors.',
      act: { kind: 'point', pick: 'atk', hint: 'Tap the glowing attacker.' },
    },
    // QUIZ — on the flood just shown
    {
      v: 'choose',
      options: ['Confidentiality', 'Integrity', 'Availability'],
      ok: 2,
      line: 'A million knocks at once. What broke?',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['the firewall', 'the human', 'the database'],
      ok: 1,
      line: "Most attacks don't break code. They trick…",
    },
    // REMEMBER — recall the third pillar by typing it
    {
      v: 'type',
      accept: ['availability'],
      line: 'Confidentiality and integrity held. Name the third.',
    },
  ],
};
