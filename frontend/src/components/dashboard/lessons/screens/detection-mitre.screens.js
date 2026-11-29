/* Detection and MITRE — attackers follow known plays, so write known rules. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['A coffee machine', 'A rule that flags a pattern', 'A backup job'],
      ok: 1,
      line: 'A detection is…',
    },
    {
      v: 'type',
      accept: ['att&ck', 'attack', 'att&ck matrix'],
      line: 'The encyclopedia of attacker moves: MITRE ____.',
    },
    {
      v: 'match',
      pairs: [
        ['New admin at 3am', 'Persistence'],
        ['Mass file reads', 'Exfiltration'],
        ['Port scan', 'Reconnaissance'],
      ],
      line: "Name the attacker's play.",
    },
    {
      v: 'terminal',
      tasks: ['cat /var/log/auth.log'],
      line: 'Your rule reads the same diary.',
    },
    {
      v: 'choose',
      options: ['Flags 45.33.12.8', 'Emails the attacker back', 'Deletes the log'],
      ok: 0,
      line: 'Three 3am root failures. Your rule…',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'intruder' },
        { m: 'server-rack', x: 1.8, name: 'rack' },
      ],
      line: 'Attackers follow known plays.',
      act: { kind: 'tap3d', pick: 'intruder', hint: 'Tap the one running a known play.' },
    },
  ],
};
