/* How websites work — teach → guide → quiz.
   First the three machines talk (show), then the glow names each job
   (guide), and only then the questions — on ideas already seen. */

export default {
  screens: [
    // TEACH — three machines, one loop, nothing to fail yet
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 0.4, name: 'server', ry: -0.4, label: 'The app' },
        { m: 'database', x: 2, name: 'database', label: 'The memory' },
      ],
      line: 'Ask, compute, answer.',
    },
    // TEACH — the question leaves the browser first
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 0.4, name: 'server', ry: -0.4, label: 'The app' },
        { m: 'database', x: 2, name: 'database', label: 'The memory' },
      ],
      line: 'The browser asks first.',
    },
    // GUIDE — the app glows; any tap counts
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 0.4, name: 'server', ry: -0.4, label: 'The app' },
        { m: 'database', x: 2, name: 'database', label: 'The memory' },
      ],
      line: 'The app does the thinking.',
      act: { kind: 'point', pick: 'server', hint: 'Tap the glowing machine.' },
    },
    // GUIDE — the memory glows
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 0.4, name: 'server', ry: -0.4, label: 'The app' },
        { m: 'database', x: 2, name: 'database', label: 'The memory' },
      ],
      line: 'The memory keeps every answer.',
      act: { kind: 'point', pick: 'database', hint: 'Tap the glowing memory.' },
    },
    // QUIZ — on the parts just taught
    {
      v: 'match',
      pairs: [
        ['HTML', 'structure'],
        ['CSS', 'style'],
        ['JavaScript', 'behaviour'],
      ],
      line: 'Match each part to its job.',
    },
    // QUIZ — the door attacks use, shown above
    {
      v: 'choose',
      options: ['The request', 'The wallpaper', 'The font'],
      ok: 0,
      line: 'Attacks ride inside…',
    },
    // REMEMBER — the loop to carry out the door
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 0.4, name: 'server', ry: -0.4, label: 'The app' },
        { m: 'database', x: 2, name: 'database', label: 'The memory' },
      ],
      line: 'Ask, compute, answer — guard every step.',
    },
  ],
};
