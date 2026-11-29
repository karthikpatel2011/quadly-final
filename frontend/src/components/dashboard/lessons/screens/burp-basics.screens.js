/* Burp basics — teach → guide → quiz.
   First the request is born and read (show, talk), Burp takes its seat
   between browser and server, the resend demo — and only then the questions. */

export default {
  screens: [
    // TEACH — show browser talking to the app, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 2, name: 'srv', label: 'The app' },
      ],
      line: 'Read the request itself.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'server', x: 2, name: 'srv', label: 'The app' },
      ],
      line: 'Every hack starts by reading requests.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing machine.' },
    },
    // TEACH — Burp takes the middle seat
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Browser' },
        { m: 'pc-tower', x: 0, name: 'burp', label: 'Burp watches' },
        { m: 'server', x: 2, name: 'srv', label: 'The app' },
      ],
      line: 'Burp sits between browser and server.',
    },
    // QUIZ — on the seat just shown
    {
      v: 'choose',
      options: ['Inside the database', 'Between browser and server', 'Inside the router'],
      ok: 1,
      line: 'Burp Proxy watches every request. Where from?',
    },
    // TEACH + ACTION — the resend demo: the server must say no
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -1.6, name: 'you', label: 'You' },
        { m: 'server', x: 1.6, name: 'srv', label: 'The app' },
      ],
      line: 'Resend with price=1. The server agrees.',
      act: { kind: 'tap3d', pick: 'srv', hint: 'Tap the machine that must say no.' },
    },
    // QUIZ — on the jobs just seen
    {
      v: 'match',
      pairs: [
        ['Intercept', 'Pause requests'],
        ['Repeater', 'Resend and edit'],
        ['History', 'Everything seen'],
      ],
      line: 'Three tabs. Match their jobs.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['Any site that loads', 'Your college ERP for fun', 'Targets you may test'],
      ok: 2,
      line: 'Burp is loaded. Point it at…',
    },
    // REMEMBER — where the check must live
    {
      v: 'choose',
      options: ['On the server', 'In the browser only', 'In Burp'],
      ok: 0,
      line: 'Where must price validation live?',
    },
  ],
};
