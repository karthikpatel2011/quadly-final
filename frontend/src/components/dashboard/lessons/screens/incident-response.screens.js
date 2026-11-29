/* Incident response — teach → guide → quiz.
   First the incident under control (show), then your machine (guide),
   then the ladder and the moves — and only then the questions. */

export default {
  screens: [
    // TEACH — the incident, managed not improvised, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'intruder', label: 'The incident' },
        { m: 'pc-tower', x: 1.8, name: 'pc', label: 'Your machine' },
      ],
      line: 'Incidents are managed, not improvised.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -2, name: 'intruder', label: 'The incident' },
        { m: 'pc-tower', x: 1.8, name: 'pc', label: 'Your machine' },
      ],
      line: 'Plan first. Panic never.',
      act: { kind: 'point', pick: 'pc', hint: 'Tap the glowing machine.' },
    },
    // QUIZ — recognize what the story showed
    {
      v: 'choose',
      options: ['A normal Tuesday', 'An incident', 'A software update'],
      ok: 1,
      line: '3 a.m. Every file renamed .locked. This is…',
    },
    // QUIZ — the ladder, in order
    {
      v: 'match',
      pairs: [
        ['Contain', 'Stop the spread'],
        ['Eradicate', 'Remove it'],
        ['Recover', 'Restore'],
        ['Prepare', 'Before anything'],
      ],
      line: 'Four moves, one ladder.',
    },
    // QUIZ — first move under fire
    {
      v: 'choose',
      options: ['Contain it', 'Pay the ransom', 'Go back to sleep'],
      ok: 0,
      line: 'Ransomware is running. First move:',
    },
    // TEACH — recovery has a safety net
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'pc-tower', x: -1.8, name: 'pc', label: 'Locked files' },
        { m: 'database', x: 1.8, name: 'backups', label: 'Your backups' },
      ],
      line: 'Backups buy the way back.',
    },
    // QUIZ — who the postmortem serves
    {
      v: 'choose',
      options: ['Blaming one person', 'Deleting the evidence', 'The whole org'],
      ok: 2,
      line: 'The postmortem is for…',
    },
  ],
};
