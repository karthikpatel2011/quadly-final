/* Incident response — the 3am pager, the ladder, the cable, the postmortem. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['A normal Tuesday', 'An incident', 'A software update'],
      ok: 1,
      line: '3am. Every file renamed .locked. This is…',
    },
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
    {
      v: 'choose',
      options: ['Contain it', 'Pay the ransom', 'Go back to sleep'],
      ok: 0,
      line: 'Ransomware is running. First move:',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'intruder' },
        { m: 'pc-tower', x: 1.8, name: 'pc' },
      ],
      line: 'Pull the cable first.',
      act: { kind: 'tap3d', pick: 'pc', hint: 'Tap the machine you pull offline.' },
    },
    {
      v: 'stage',
      models: [
        { m: 'pc-tower', x: -1.8, name: 'pc' },
        { m: 'database', x: 1.8, name: 'backups' },
      ],
      line: 'Backups buy the way back.',
      act: { kind: 'tap3d', pick: 'backups', hint: 'Tap what brings the files home.' },
    },
    {
      v: 'choose',
      options: ['Blaming one person', 'Deleting the evidence', 'The whole org'],
      ok: 2,
      line: 'The postmortem is for…',
    },
  ],
};
