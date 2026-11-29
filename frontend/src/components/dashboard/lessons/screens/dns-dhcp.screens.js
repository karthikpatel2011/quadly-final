/* DNS and DHCP — the phone book, felt. */
export default {
  screens: [
    {
      v: 'translate',
      line: 'DNS turns names into numbers.',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop' },
        { m: 'phone', x: -0.6, z: 0.8, s: 0.9, name: 'phone' },
        { m: 'server', x: 1.8, name: 'dns', ry: -0.5 },
      ],
      line: 'Somebody answers the name for you.',
      act: { kind: 'tap3d', pick: 'dns', hint: 'Tap the one that answers names.' },
    },
    {
      v: 'choose',
      options: ['It stores your files', 'It gives your laptop an IP when you join', 'It blocks hackers'],
      ok: 1,
      line: 'DHCP does the second one.',
    },
    {
      v: 'choose',
      options: ['42.9 KB of data', 'An IP address like 142.250.183.14', 'A password'],
      ok: 1,
      line: 'You type google.com — DNS hands back…',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server-rack', x: 2.2, name: 'server' },
      ],
      line: 'Now the real request can start.',
      act: { kind: 'tap3d', pick: 'server', hint: 'Tap where the request goes next.' },
    },
  ],
};
