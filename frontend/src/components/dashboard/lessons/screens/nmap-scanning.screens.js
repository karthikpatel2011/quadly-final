/* Nmap scanning — teach → guide → quiz.
   First the scanner knocks and doors answer (show, talk), the doors game,
   then the guard and the law — and only then the questions. */

export default {
  screens: [
    // TEACH — show the scanner facing the target, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'The scanner' },
        { m: 'server', x: 2, name: 'srv', label: 'The target' },
      ],
      line: 'Knock every door first.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'The scanner' },
        { m: 'server', x: 2, name: 'srv', label: 'The target' },
      ],
      line: 'Nmap knocks; every reply reveals a door.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing scanner.' },
    },
    // TEACH — the target wears numbered doors
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'The scanner' },
        { m: 'server', x: 2, name: 'srv', label: ':22 · :80 · :443' },
      ],
      line: 'Open doors answer. Closed ones stay silent.',
    },
    // QUIZ-ACTION — the doors game, on the doors just shown
    {
      v: 'doors',
      doors: [
        { n: '22', app: 'SSH' },
        { n: '80', app: 'Web' },
        { n: '443', app: 'Secure web' },
      ],
      line: 'Which door is the web?',
      act: { kind: 'tap', pick: '80' },
    },
    // QUIZ — on the replies just seen
    {
      v: 'choose',
      options: ['Hidden files', 'Open ports', 'Router admin password'],
      ok: 1,
      line: 'Nmap knocks on 65,000 doors. What comes back?',
    },
    // QUIZ — recall the tool by typing it
    {
      v: 'type',
      accept: ['nmap'],
      line: 'The scanner behind all of this. Type its name.',
    },
    // GUIDE — the guard glows
    {
      v: 'stage',
      models: [
        { m: 'firewall', x: -1.4, name: 'fw', label: 'The guard' },
        { m: 'server-rack', x: 1.6, name: 'rack', label: 'Hidden doors' },
      ],
      line: 'Some doors hide behind this guard.',
      act: { kind: 'point', pick: 'fw', hint: 'Tap the glowing guard.' },
    },
    // QUIZ — on the law of scanning
    {
      v: 'choose',
      options: ['Encouraged by companies', 'A great portfolio piece', 'Illegal without permission'],
      ok: 2,
      line: 'You scan a random website at 2 AM.',
    },
    // REMEMBER — permission comes first
    {
      v: 'choose',
      options: ['Written permission', 'The scan itself', 'A report'],
      ok: 0,
      line: 'A client hires you to scan. First?',
    },
  ],
};
