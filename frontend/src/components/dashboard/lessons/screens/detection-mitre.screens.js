/* Detection and MITRE — teach → guide → quiz.
   First the playbook (show), then the rule reading the same diary (guide),
   then plays and the playbook's name — and only then the questions. */

export default {
  screens: [
    // TEACH — the attacker and his playbook, no failing possible
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: 0, name: 'intruder', label: 'Known plays' },
      ],
      line: 'Attackers follow a playbook.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: 0, name: 'intruder', label: 'Known plays' },
      ],
      line: 'Same moves. Every time.',
      act: { kind: 'point', pick: 'intruder', hint: 'Tap the glowing attacker.' },
    },
    // TEACH — the rule reads the diary you already know
    {
      v: 'terminal',
      tasks: ['cat /var/log/auth.log'],
      line: 'A rule reads this diary for you.',
    },
    // QUIZ — on the idea just named
    {
      v: 'choose',
      options: ['A coffee machine', 'A rule that flags a pattern', 'A backup job'],
      ok: 1,
      line: 'A detection is…',
    },
    // QUIZ — on the log lines just read
    {
      v: 'choose',
      options: ['Flags 45.33.12.8', 'Emails the attacker back', 'Deletes the log'],
      ok: 0,
      line: 'Three 3 a.m. root failures. Your rule…',
    },
    // QUIZ — name the plays
    {
      v: 'match',
      pairs: [
        ['New admin at 3am', 'Persistence'],
        ['Mass file reads', 'Exfiltration'],
        ['Port scan', 'Reconnaissance'],
      ],
      line: "Name the attacker's play.",
    },
    // QUIZ — name the playbook
    {
      v: 'type',
      accept: ['att&ck', 'attack', 'mitre att&ck', 'mitre attack', 'att&ck matrix'],
      line: 'The encyclopedia of attacker moves: MITRE ____.',
    },
  ],
};
