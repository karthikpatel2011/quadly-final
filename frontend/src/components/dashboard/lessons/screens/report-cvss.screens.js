/* Reporting and CVSS — the deliverable is words, not shells. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['A report', 'A shell', 'An apology'],
      ok: 0,
      line: 'A pentest delivers…',
    },
    {
      v: 'match',
      pairs: [
        ['Executive summary', 'for the boss'],
        ['Findings', 'what and proof'],
        ['Remediation', 'how to fix'],
      ],
      line: 'Every section has a reader.',
    },
    {
      v: 'choose',
      options: ['Page counts', 'Severity 0-10', 'Developer salaries'],
      ok: 1,
      line: 'CVSS scores…',
    },
    {
      v: 'type',
      accept: ['critical', 'high', 'panic'],
      line: 'A CVSS of 8.6 means…',
    },
    {
      v: 'stage',
      models: [{ m: 'laptop', x: 0, name: 'laptop' }],
      cam: 'close',
      line: 'Clear writing is the job.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap your final tool.' },
    },
  ],
};
