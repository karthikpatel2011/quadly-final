/* Reporting and CVSS — teach → guide → quiz.
   First the deliverable shows itself (show), then the glow lands on it
   (guide), then sections, scores, and the severity check. */

export default {
  screens: [
    // TEACH — the deliverable, alone on the desk
    {
      v: 'stage',
      talk: true,
      models: [{ m: 'laptop', x: 0, name: 'laptop', label: 'The real deliverable' }],
      line: 'The report IS the pentest.',
    },
    // TEACH — why words outlive shells
    {
      v: 'stage',
      talk: true,
      models: [{ m: 'laptop', x: 0, name: 'laptop', label: 'The real deliverable' }],
      line: 'Shells fade. Words remain.',
    },
    // GUIDE — the laptop glows; any tap counts
    {
      v: 'stage',
      talk: true,
      models: [{ m: 'laptop', x: 0, name: 'laptop', label: 'The real deliverable' }],
      line: 'The client reads this — not your terminal.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing laptop.' },
    },
    // QUIZ — the sections, matched to their readers
    {
      v: 'match',
      pairs: [
        ['Executive summary', 'for the boss'],
        ['Findings', 'what and proof'],
        ['Remediation', 'the fix'],
      ],
      line: 'Every section has a reader.',
    },
    // QUIZ — what CVSS actually measures
    {
      v: 'choose',
      options: ['Page counts', 'Severity 0-10', 'Developer salaries'],
      ok: 1,
      line: 'CVSS scores…',
    },
    // QUIZ — read a score out loud
    {
      v: 'type',
      accept: ['critical', 'high', 'panic'],
      line: 'A CVSS of 8.6 means…',
    },
    // REMEMBER — the whole job in one sentence
    {
      v: 'stage',
      talk: true,
      models: [{ m: 'laptop', x: 0, name: 'laptop', label: 'The real deliverable' }],
      line: 'Write clearly, so they fix it.',
    },
  ],
};
