/* Skill gap — audit yourself against real job posts, then close the gap. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -1.5, name: 'laptop' },
        { m: 'phone', x: 1.5, name: 'phone' },
      ],
      line: "You can't fix a gap you can't see.",
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap where the audit begins.' },
    },
    {
      v: 'choose',
      options: ['job posts', 'online quizzes', 'salary surveys'],
      ok: 0,
      line: 'Step one: take 10 real…',
    },
    {
      v: 'match',
      pairs: [['fundamentals', 'must — the core'], ['one tool, deep', 'must — the proof'], ['communication', 'must — the multiplier']],
      line: 'Every posting demands all three.',
    },
    {
      v: 'choose',
      options: ['a reason to panic', 'a step or project', 'a bigger worry'],
      ok: 1,
      line: 'Turn every red line into…',
    },
    {
      v: 'type',
      accept: ['monthly', 'every month', 'each month', 'once a month', 'every 30 days', '30 days'],
      line: 'How often to redo the check?',
    },
    {
      v: 'choose',
      options: ['a longer gap', 'background anxiety', 'job offers'],
      ok: 2,
      line: 'Monthly reps quietly become…',
    },
  ],
};
