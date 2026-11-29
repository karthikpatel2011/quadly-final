/* Burp basics — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['Inside the database', 'Between browser and server', 'Inside the router'],
      ok: 1,
      line: 'Burp Proxy watches every request. Where does it sit?',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server', x: 2, name: 'server' },
      ],
      line: 'Read the request itself.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap where the request is born.' },
    },
    {
      v: 'choose',
      options: ['boundary', 'renderer', 'cache'],
      ok: 0,
      line: 'The browser is not the…',
    },
    {
      v: 'match',
      pairs: [
        ['Intercept', 'Pause requests'],
        ['Repeater', 'Resend and edit'],
        ['History', 'Everything seen'],
      ],
      line: 'Three tabs. Match their jobs.',
    },
    {
      v: 'choose',
      options: ['Any site that loads', 'Your college ERP for fun', 'Targets you may test'],
      ok: 2,
      line: 'Burp is loaded. Point it at…',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.6, name: 'you' },
        { m: 'server', x: 1.6, name: 'server' },
      ],
      line: 'Resend with price=1. The server agrees.',
      act: { kind: 'tap3d', pick: 'server', hint: 'Tap the machine that must say no.' },
    },
    {
      v: 'choose',
      options: ['On the server', 'In the browser only', 'In Burp'],
      ok: 0,
      line: 'Where does price validation belong?',
    },
  ],
};
