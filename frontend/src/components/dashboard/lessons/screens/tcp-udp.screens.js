/* TCP vs UDP — the careful courier and the quick one. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server-rack', x: 2, name: 'server' },
      ],
      line: 'Two machines. Two ways to talk.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap the one that talks first.' },
    },
    {
      v: 'choose',
      options: ['Sends and hopes for the best', 'Checks that every piece arrived', 'Only sends to phones'],
      ok: 1,
      line: 'TCP is the careful one. It…',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server', x: 1.8, name: 'server' },
      ],
      line: 'TCP knocks first — that knock is SYN.',
      act: { kind: 'tap3d', pick: 'server', hint: 'Tap the one receiving the knock.' },
    },
    {
      v: 'choose',
      options: ['"Hello — can we talk?"', '"Goodbye forever"', '"Send everything now"'],
      ok: 0,
      line: 'So SYN really means…?',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'phone', x: 1.4, z: 0.6, s: 0.9, name: 'phone' },
      ],
      line: 'UDP: fast, no delivery receipts.',
      act: { kind: 'tap3d', pick: 'phone', hint: 'Tap the gadget that hates waiting.' },
    },
    {
      v: 'choose',
      options: ['TCP — perfect but laggy', 'UDP — fast, tolerates glitches', 'Bluetooth'],
      ok: 1,
      line: 'A video call uses…?',
    },
    {
      v: 'doors',
      doors: [
        { n: '22', app: 'SSH' },
        { n: '53', app: 'DNS' },
        { n: '80', app: 'Web' },
        { n: '443', app: 'Secure web' },
      ],
      line: 'Apps meet at numbered doors — ports.',
      act: { kind: 'tap', pick: '443' },
      hint: 'Tap the secure web door.',
    },
    {
      v: 'match',
      pairs: [['HTTPS', '443'], ['SSH', '22'], ['DNS', '53']],
      line: 'Match app to port.',
    },
    {
      v: 'choose',
      options: ['UDP', 'DNS', 'TCP'],
      ok: 2,
      line: 'Which one checks every delivery?',
    },
  ],
};
