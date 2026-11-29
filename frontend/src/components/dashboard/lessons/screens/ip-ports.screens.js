/* IP addresses and ports — teach → guide → quiz.
   First the machines talk (show), then addresses get names (guide),
   then doors, and only then the questions. */

export default {
  screens: [
    // TEACH — show two machines talking, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'You' },
        { m: 'server', x: 2.2, name: 'server', label: 'A machine far away' },
      ],
      line: 'Two friends want to talk.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'You' },
        { m: 'server', x: 2.2, name: 'server', label: 'A machine far away' },
      ],
      line: 'Yours speaks first.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing machine.' },
    },
    // TEACH — addresses appear on both machines
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: '192.168.1.7' },
        { m: 'server', x: 2.2, name: 'server', label: '142.250.183.14' },
      ],
      line: 'Every machine wears an address.',
    },
    // QUIZ — on the idea just shown
    {
      v: 'choose',
      options: ['An IP address', 'An OTP', 'A password'],
      ok: 0,
      line: 'That address is called an…',
    },
    // TEACH — the server grows doors
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: '192.168.1.7' },
        { m: 'server', x: 2.2, name: 'server', label: ':80 · :22 · :25' },
      ],
      line: 'One machine. Many doors.',
      act: { kind: 'point', pick: 'server', hint: 'Tap the machine with doors.' },
    },
    // QUIZ
    {
      v: 'choose',
      options: ['One app', 'One user', 'One country'],
      ok: 0,
      line: 'Each door belongs to…',
    },
    // QUIZ-ACTION — the doors game
    {
      v: 'doors',
      doors: [
        { n: '21', app: 'FTP' },
        { n: '22', app: 'SSH' },
        { n: '80', app: 'Web' },
        { n: '443', app: 'Secure web' },
        { n: '25', app: 'Mail' },
      ],
      line: 'Websites live behind door 80.',
      act: { kind: 'tap', pick: '80' },
    },
    {
      v: 'match',
      pairs: [['SSH', '22'], ['Web', '80'], ['Mail', '25']],
      line: 'Match the doors.',
    },
    {
      v: 'choose',
      options: ['Invitations', 'Decorations', 'Broken'],
      ok: 0,
      line: 'Open doors are…',
    },
  ],
};
