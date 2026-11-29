/* CIA triad — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'match',
      pairs: [
        ['Database leaked online', 'Confidentiality'],
        ['Marks changed on portal', 'Integrity'],
        ['Site down on result day', 'Availability'],
      ],
      line: "You're on the job. Match the damage.",
    },
    {
      v: 'choose',
      options: ['Confidentiality', 'Integrity', 'Availability'],
      ok: 2,
      line: 'Ten thousand laptops knock at once. What broke?',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker' },
        { m: 'server', x: 2, name: 'server' },
      ],
      line: 'One laptop, many attacks.',
      act: { kind: 'tap3d', pick: 'attacker', hint: 'Tap the source of the attacks.' },
    },
    {
      v: 'choose',
      options: ['the firewall', 'the human', 'the database'],
      ok: 1,
      line: "Most attacks don't break code. They trick…",
    },
    {
      v: 'type',
      accept: ['availability'],
      line: 'C and I held. Name the third pillar.',
    },
    {
      v: 'stage',
      models: [
        { m: 'database', x: -1.5, name: 'db' },
        { m: 'attacker', x: 1.5, name: 'attacker' },
      ],
      line: 'The leak started here.',
      act: { kind: 'tap3d', pick: 'db', hint: 'Tap where the leak began.' },
    },
    {
      v: 'choose',
      options: ['Tailgating into the lab', 'SQL injection', 'Port scanning'],
      ok: 0,
      line: 'Which attack needs no computer skills at all?',
    },
  ],
};
