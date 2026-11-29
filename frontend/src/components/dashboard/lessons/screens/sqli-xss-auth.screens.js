/* SQLi, XSS and broken auth — input turning into code. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['A string, ignored', 'Just data', 'Code'],
      ok: 2,
      line: 'SQLi: your input is treated as…',
    },
    {
      v: 'choose',
      options: ["Someone else's browser", 'Your terminal', 'The database'],
      ok: 0,
      line: 'XSS runs in…',
    },
    {
      v: 'match',
      pairs: [
        ['SQLi', 'the query'],
        ['XSS', 'the browser'],
        ['Broken auth', 'the login'],
      ],
      line: 'Each bug has a home.',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'database', x: 1.6, name: 'database', z: 0.4 },
      ],
      line: 'The database answers everything.',
      act: { kind: 'tap3d', pick: 'database', hint: 'Tap the one that answers.' },
    },
    {
      v: 'choose',
      options: ['String gluing', 'Parameterised queries', 'Hiding errors'],
      ok: 1,
      line: 'The fix for SQLi is…',
    },
  ],
};
