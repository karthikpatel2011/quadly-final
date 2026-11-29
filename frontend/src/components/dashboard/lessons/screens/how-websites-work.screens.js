/* How websites work — the ask-and-answer loop, felt. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server', x: 0.4, name: 'server', ry: -0.4 },
        { m: 'database', x: 2, name: 'database' },
      ],
      line: 'Front end asks, back end answers.',
      act: { kind: 'tap3d', pick: 'server', hint: 'Tap the back end.' },
    },
    {
      v: 'match',
      pairs: [
        ['HTML', 'structure'],
        ['CSS', 'style'],
        ['JavaScript', 'behaviour'],
        ['Database', 'memory'],
      ],
      line: 'Match each part to its job.',
    },
    {
      v: 'choose',
      options: ['The wallpaper', 'The request', 'The font'],
      ok: 1,
      line: 'Attacks hide in…',
    },
    {
      v: 'type',
      accept: ['view-source', 'view source', 'view-source:'],
      line: 'First peek behind a page? Open…',
    },
  ],
};
