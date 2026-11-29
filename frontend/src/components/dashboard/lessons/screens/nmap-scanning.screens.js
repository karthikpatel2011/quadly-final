/* Nmap scanning — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server', x: 2, name: 'server' },
      ],
      line: 'Knock every door first.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap your machine doing the knocking.' },
    },
    {
      v: 'choose',
      options: ['Hidden files', 'Open ports', 'Router admin password'],
      ok: 1,
      line: 'Nmap knocks on 65,000 doors. What comes back?',
    },
    {
      v: 'doors',
      doors: [
        { n: '22', app: 'SSH' },
        { n: '80', app: 'Web' },
        { n: '443', app: 'Secure web' },
      ],
      line: 'Which door is the web?',
      act: { kind: 'tap', pick: '80' },
    },
    {
      v: 'choose',
      options: ['Encouraged by companies', 'A great portfolio piece', 'Illegal without permission'],
      ok: 2,
      line: 'You scan a random website at 2 AM.',
    },
    {
      v: 'type',
      accept: ['nmap'],
      line: 'The scanner behind all this — type its name.',
    },
    {
      v: 'stage',
      models: [
        { m: 'firewall', x: -1.4, name: 'fw' },
        { m: 'server-rack', x: 1.6, name: 'rack' },
      ],
      line: 'Some doors hide behind this guard.',
      act: { kind: 'tap3d', pick: 'fw', hint: 'Tap the guard.' },
    },
    {
      v: 'choose',
      options: ['Written permission', 'The scan itself', 'A report'],
      ok: 0,
      line: 'Client hires you to scan. What comes first?',
    },
  ],
};
