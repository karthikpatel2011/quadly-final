/* IAM and access — teach → guide → quiz.
   First the guard shows itself, then the rule and the leak,
   and only then the questions. */

export default {
  screens: [
    // TEACH — the guard appears, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'database', x: 0, name: 'db', label: 'Who gets in?' },
      ],
      line: 'IAM decides who gets in.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'database', x: 0, name: 'db', label: 'Who gets in?' },
      ],
      line: 'The guard checks every knock.',
      act: { kind: 'point', pick: 'db', hint: 'Tap the glowing database.' },
    },
    // TEACH — the rule, in plain sight
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'database', x: -2, name: 'db', label: 'Who gets in?' },
        { m: 'laptop', x: 2, name: 'laptop', label: 'Just reads' },
      ],
      line: 'Give the smallest access that works.',
    },
    // QUIZ — on the rule just shown
    {
      v: 'choose',
      options: ['least privilege', 'full trust', 'open access'],
      ok: 0,
      line: 'That rule is called…',
    },
    // GUIDE — the leak, pointed
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'database', x: -2, name: 'db', label: 'Who gets in?' },
        { m: 'laptop', x: 2, name: 'laptop', label: 'Keys in the code' },
      ],
      line: 'Access keys leak into GitHub.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the leaking laptop.' },
    },
    // QUIZ — typed, on the leak just shown
    {
      v: 'type',
      accept: ['access keys', 'keys', 'api keys', 'secret keys', 'aws keys', 'credentials'],
      line: 'What leaks into GitHub?',
    },
    // TEACH — root gets a name
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'database', x: -2, name: 'db', label: 'Root — master key' },
        { m: 'laptop', x: 2, name: 'laptop', label: 'Daily login' },
      ],
      line: 'Root unlocks everything. Park it.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['your everyday login', 'the master key — park it', 'a free trial'],
      ok: 1,
      line: 'The root account is…',
    },
  ],
};
