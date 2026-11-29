/* TCP vs UDP — teach → guide → quiz.
   First the handshake plays out on stage (show), then the careful courier,
   then the quick one, and only then the questions. */

export default {
  screens: [
    // TEACH — the handshake, shown as floating words between machines
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'SYN' },
        { m: 'server', x: 2.2, name: 'server', label: 'SYN-ACK' },
      ],
      line: 'TCP knocks first. Watch the handshake.',
    },
    // GUIDE — point the knocker
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'SYN' },
        { m: 'server', x: 2.2, name: 'server', label: 'SYN-ACK' },
      ],
      line: 'Your machine knocks first: SYN.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing knocker.' },
    },
    // TEACH — the final nod opens the line
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'ACK' },
        { m: 'server', x: 2.2, name: 'server', label: 'Connected' },
      ],
      line: 'One nod more: ACK. Connected.',
    },
    // TEACH — what TCP does after the handshake
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'TCP — reliable' },
        { m: 'server', x: 2.2, name: 'server', label: 'TCP — reliable' },
      ],
      line: 'TCP checks. Lost pieces get resent.',
    },
    // GUIDE — point the checker
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'TCP — reliable' },
        { m: 'server', x: 2.2, name: 'server', label: 'TCP — reliable' },
      ],
      line: 'Lost pieces? TCP sends them again.',
      act: { kind: 'point', pick: 'server', hint: 'Tap the glowing checker.' },
    },
    // QUIZ — on the reliability just shown
    {
      v: 'choose',
      options: ['Checks every delivery', 'Sends and hopes', 'Never knocks back'],
      ok: 0,
      line: 'So TCP is the one that…',
    },
    // TEACH — UDP, the quick one
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'phone', x: -2.2, name: 'phone', label: 'UDP · fast' },
        { m: 'cloud', x: 2.2, name: 'cloud', label: 'UDP · fast' },
      ],
      line: 'UDP: fast, no delivery receipts.',
    },
    // QUIZ — on the trade-off just shown
    {
      v: 'choose',
      options: ['UDP — fast, glitch-friendly', 'TCP — slow but perfect', 'Bluetooth only'],
      ok: 0,
      line: 'A laggy video call picks…?',
    },
    // QUIZ — ports, already learned in the last lesson
    {
      v: 'match',
      pairs: [['HTTPS', '443'], ['SSH', '22'], ['DNS', '53']],
      line: 'Match app to door.',
    },
    // QUIZ — remember
    {
      v: 'choose',
      options: ['TCP', 'UDP', 'DNS'],
      ok: 0,
      line: 'Remember: the careful handshake belongs to…?',
    },
  ],
};
