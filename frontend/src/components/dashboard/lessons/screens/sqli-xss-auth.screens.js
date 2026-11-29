/* SQLi, XSS and broken auth — teach → guide → quiz.
   First the machines show input turning into code (show), then the glow
   traces where it lands (guide), and only then the questions. */

export default {
  screens: [
    // TEACH — input arrives; nothing to fail yet
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your input goes in' },
        { m: 'database', x: 1.6, name: 'database', z: 0.4, label: 'The database' },
      ],
      line: "Input becomes code? That's the bug.",
    },
    // TEACH — the injection idea, slowly
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your input goes in' },
        { m: 'database', x: 1.6, name: 'database', z: 0.4, label: 'The database' },
      ],
      line: 'One stray quote changes everything.',
    },
    // GUIDE — the database glows; any tap counts
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your input goes in' },
        { m: 'database', x: 1.6, name: 'database', z: 0.4, label: 'The database' },
      ],
      line: 'The database runs what it receives.',
      act: { kind: 'point', pick: 'database', hint: 'Tap the glowing database.' },
    },
    // GUIDE — the input glows
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your input goes in' },
        { m: 'database', x: 1.6, name: 'database', z: 0.4, label: 'The database' },
      ],
      line: 'Query, browser, login — three doors for input.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing laptop.' },
    },
    // QUIZ — the three homes, just named above
    {
      v: 'match',
      pairs: [
        ['SQLi', 'the query'],
        ['XSS', 'the browser'],
        ['Broken auth', 'the login'],
      ],
      line: 'Each bug has a home.',
    },
    // QUIZ — the fix, on the idea just shown
    {
      v: 'choose',
      options: ['String gluing', 'Parameterised queries', 'Hiding errors'],
      ok: 1,
      line: 'The fix for SQLi is…',
    },
    // REMEMBER — carry this out the door
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your input goes in' },
        { m: 'database', x: 1.6, name: 'database', z: 0.4, label: 'The database' },
      ],
      line: 'Never trust input. Test only with permission.',
    },
  ],
};
