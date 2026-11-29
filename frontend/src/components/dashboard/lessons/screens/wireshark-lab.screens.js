/* Wireshark lab — framed honestly: you will run this on your own machine. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'switch', x: 1.6, name: 'switch' },
      ],
      line: 'Wireshark, a free app, watches your wire.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap the laptop it lives on.' },
    },
    {
      v: 'choose',
      options: ['Every packet crossing your wire', 'Only the sites you visit', 'Only passwords'],
      ok: 0,
      line: 'Open it and you see…?',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop' },
        { m: 'switch', x: 1.4, name: 'wire' },
      ],
      line: 'Capturing means recording packets as they pass.',
      act: { kind: 'tap3d', pick: 'wire', hint: 'Tap the wire it listens on.' },
    },
    {
      v: 'type',
      accept: ['http'],
      line: 'Want only web traffic? Type…',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: 0, name: 'laptop' },
      ],
      focus: 'laptop',
      line: 'Only web packets remain.',
    },
    {
      v: 'choose',
      options: ['Find open at a café', 'Own or have permission to use', 'Feel like exploring'],
      ok: 1,
      line: 'Capture only on networks you…?',
    },
    {
      v: 'choose',
      options: ['Inside this lesson only', "On a stranger's laptop", 'On your own computer'],
      ok: 2,
      line: 'So the real capture happens…?',
    },
  ],
};
