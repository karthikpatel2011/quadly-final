/* IAM and access — who can do what, and how keys escape. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['who can do what', 'where servers live', 'what resources cost'],
      ok: 0,
      line: 'IAM decides one thing:',
    },
    {
      v: 'match',
      pairs: [['admin role', 'full control'], ['read-only role', 'look, no touch'], ['no role', 'no entry']],
      line: 'Match the role to its reach.',
    },
    {
      v: 'type',
      accept: ['least privilege', 'least-privilege', 'the principle of least privilege', 'principle of least privilege', 'polp'],
      line: 'Give only needed access. Name the rule.',
    },
    {
      v: 'stage',
      models: [
        { m: 'database', x: -1.5, name: 'db' },
        { m: 'laptop', x: 1.5, name: 'laptop' },
      ],
      line: 'Access keys leak into GitHub.',
      act: { kind: 'tap3d', pick: 'db', hint: 'Tap the exposed data.' },
    },
    {
      v: 'choose',
      options: ['Ignore it — nobody noticed', 'Email the attacker back', 'Rotate it immediately'],
      ok: 2,
      line: 'A key just leaked. You…',
    },
    {
      v: 'choose',
      options: ['your everyday login', 'the master key — park it', 'a free trial'],
      ok: 1,
      line: 'The root account is…',
    },
  ],
};
