/* SIEM basics — teach → guide → quiz.
   First the machines talking (show), then the room that listens (guide),
   then verdicts and the queue — and only then the questions. */

export default {
  screens: [
    // TEACH — four machines, all writing the same kind of lines
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'server-rack', x: -1.8, name: 'rack', label: 'logs' },
        { m: 'router', x: -0.6, name: 'router', label: 'logs' },
        { m: 'switch', x: 0.6, name: 'switch', label: 'logs' },
        { m: 'cloud', x: 1.8, name: 'cloud', label: 'logs' },
      ],
      line: 'Logs arrive from everywhere.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'server-rack', x: -1.8, name: 'rack', label: 'logs' },
        { m: 'router', x: -0.6, name: 'router', label: 'logs' },
        { m: 'switch', x: 0.6, name: 'switch', label: 'logs' },
        { m: 'cloud', x: 1.8, name: 'cloud', label: 'logs' },
      ],
      line: 'They all land in one room.',
      act: { kind: 'point', pick: 'rack', hint: 'Tap the glowing machine.' },
    },
    // TEACH — even the intruder writes into the diary
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'intruder', label: 'An intruder' },
        { m: 'server-rack', x: 1.8, name: 'rack', label: 'logs' },
      ],
      line: 'Even an intruder leaves diary entries.',
    },
    // QUIZ — on what was just shown
    {
      v: 'choose',
      options: ['Log lines', 'Private letters', 'Nothing at all'],
      ok: 0,
      line: 'His failed logins become…',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['Only antivirus hits', 'All those logs', 'Nothing — it deletes them'],
      ok: 1,
      line: 'A SIEM collects…',
    },
    // QUIZ
    {
      v: 'match',
      pairs: [
        ['True positive', 'A real attack'],
        ['False positive', 'A harmless alert'],
        ['False negative', 'A missed attack'],
      ],
      line: 'Every alert gets a verdict.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['Grocery lists', 'Meeting invites', 'Alerts'],
      ok: 2,
      line: 'Your shift queue fills with…',
    },
  ],
};
