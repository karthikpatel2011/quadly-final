/* Skill gap — teach → guide → quiz.
   First you meet the market, then the musts,
   and only then the questions. */

export default {
  screens: [
    // TEACH — you versus the market, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'You' },
        { m: 'phone', x: 2, name: 'phone', label: 'The market' },
      ],
      line: 'Ten job posts. One honest list.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'You' },
        { m: 'phone', x: 2, name: 'phone', label: 'The market' },
      ],
      line: 'Compare yourself. Honestly.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing laptop.' },
    },
    // TEACH — the three musts get names
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'fundamentals', label: 'Fundamentals — must' },
        { m: 'phone', x: 0, name: 'tool', label: 'One tool, deep — must' },
        { m: 'pc-tower', x: 2, name: 'comms', label: 'Communication — must' },
      ],
      line: 'Every posting demands all three.',
    },
    // QUIZ — on the musts just shown
    {
      v: 'match',
      pairs: [['fundamentals', 'must — the core'], ['one tool, deep', 'must — the proof'], ['communication', 'must — the multiplier']],
      line: 'Match each skill to its weight.',
    },
    // TEACH — red lines become work
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Red lines found' },
        { m: 'phone', x: 2, name: 'phone', label: 'Your list' },
      ],
      line: 'Each gap: a step or project.',
    },
    // QUIZ — on the idea just shown
    {
      v: 'choose',
      options: ['a reason to panic', 'a step or project', 'a bigger worry'],
      ok: 1,
      line: 'Turn every red line into…',
    },
    // GUIDE — the recheck, pointed
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your list' },
        { m: 'phone', x: 2, name: 'phone', label: 'Fresh posts' },
      ],
      line: 'New posts drop monthly. Recheck.',
      act: { kind: 'point', pick: 'phone', hint: 'Tap the glowing market.' },
    },
    // QUIZ — typed, on the rhythm just shown
    {
      v: 'type',
      accept: ['month', 'monthly', 'every month', 'each month', 'once a month', '30 days'],
      line: 'Redo the check every…',
    },
  ],
};
