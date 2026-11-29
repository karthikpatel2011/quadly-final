/* How the internet works — one packet's little journey, felt. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'router', x: 1.6, name: 'router' },
      ],
      line: 'Your message breaks into packets. Start here.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap your laptop.' },
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop' },
        { m: 'router', x: -0.6, z: 0.6, s: 0.85, name: 'router' },
        { m: 'cloud', x: 1.8, name: 'cloud' },
      ],
      line: 'It hops through the internet.',
      act: { kind: 'tap3d', pick: 'cloud', hint: 'Tap where your packet goes next.' },
    },
    {
      v: 'choose',
      options: ['Many computers, linked', 'One giant computer', 'A cable to the moon'],
      ok: 0,
      line: 'The internet is just linked computers.',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'server-rack', x: 2, name: 'server' },
      ],
      focus: 'server',
      line: 'A server answers.',
    },
    {
      v: 'choose',
      options: ['A server asks, you answer', 'Your laptop asks, a server answers', 'Nobody asks, nobody answers'],
      ok: 1,
      line: 'So who asks, who answers?',
    },
    {
      v: 'type',
      accept: ['packet', 'a packet'],
      line: 'A small addressed chunk is called a…?',
    },
    {
      v: 'choose',
      options: ['One giant file', 'Paper letters', 'Small packets'],
      ok: 2,
      line: 'So the internet moves…',
    },
  ],
};
