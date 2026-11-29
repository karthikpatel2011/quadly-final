/* IP addresses and ports — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop' },
        { m: 'server-rack', x: 2.2, name: 'server' },
      ],
      line: 'Two machines. One wants to talk.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap the machine that ASKS.' },
    },
    {
      v: 'doors',
      doors: [
        { n: '21', app: 'FTP' },
        { n: '22', app: 'SSH' },
        { n: '80', app: 'Web' },
        { n: '443', app: 'Secure web' },
        { n: '25', app: 'Mail' },
      ],
      line: 'Every app uses a door.',
      act: { kind: 'tap', pick: '80' },
    },
    {
      v: 'doors',
      doors: [
        { n: '21', app: 'FTP' },
        { n: '22', app: 'SSH' },
        { n: '80', app: 'Web' },
        { n: '443', app: 'Secure web' },
        { n: '25', app: 'Mail' },
      ],
      line: 'Port 80 = websites.',
      act: { kind: 'tap', pick: '443' },
    },
    {
      v: 'stage',
      models: [
        { m: 'server', x: 0, name: 'server' },
      ],
      cam: 'close',
      line: 'Open doors are invitations.',
      act: { kind: 'tap3d', pick: 'server', hint: 'Tap the machine holding the doors.' },
    },
    {
      v: 'match',
      pairs: [['SSH', '22'], ['Web', '80'], ['Mail', '25']],
      line: 'Match the door.',
    },
    {
      v: 'choose',
      options: ['21', '443', '25'],
      ok: 1,
      line: 'Which door does HTTPS knock on?',
    },
    {
      v: 'choose',
      options: ['To slow the site down', 'So one machine runs many apps', 'To hide the server'],
      ok: 1,
      line: 'Why doors at all?',
    },
  ],
};
