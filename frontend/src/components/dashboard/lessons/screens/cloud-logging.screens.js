/* Cloud logging — teach → guide → quiz.
   First the deed and its record, then the alarms,
   and only then the questions. */

export default {
  screens: [
    // TEACH — deed and record, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'server-rack', x: -2, name: 'rack', label: 'The deed' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'The record' },
      ],
      line: 'Who did what, from where.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'server-rack', x: -2, name: 'rack', label: 'The deed' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'The record' },
      ],
      line: 'The record never forgets.',
      act: { kind: 'point', pick: 'cloud', hint: 'Tap the glowing cloud.' },
    },
    // TEACH — every move gets written down
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Root login. New key. Public bucket.' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'Every move — logged' },
      ],
      line: 'Every move gets written down.',
    },
    // QUIZ — on the events just shown
    {
      v: 'match',
      pairs: [['root login', 'alarm — always'], ['new key created', 'alarm — verify it'], ['bucket public', 'alarm — lock down']],
      line: 'All three should wake you up.',
    },
    // TEACH — attackers want the lights off
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Turn them off' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'The record' },
      ],
      line: 'Attackers attack the logging first.',
    },
    // GUIDE — the intruder, pointed
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'No logs. No evidence.' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'The record' },
      ],
      line: 'Silence the record first.',
      act: { kind: 'point', pick: 'attacker', hint: 'Tap the glowing intruder.' },
    },
    // QUIZ — on the idea just shown
    {
      v: 'choose',
      options: ['read them for fun', 'turn them off', 'slow the site down'],
      ok: 1,
      line: 'Attackers target logs to…',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['a normal Tuesday', 'an incident', 'good news'],
      ok: 1,
      line: 'Root login at 3am. That is…',
    },
  ],
};
