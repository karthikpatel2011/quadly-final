/* How the internet works — teach → guide → quiz.
   First two machines talk (show), then you point, the packet appears,
   and only then the questions. */

export default {
  screens: [
    // TEACH — two machines talking, nothing to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'You' },
        { m: 'server', x: 2.2, name: 'server', label: 'A machine far away' },
      ],
      line: 'Two machines want to talk.',
    },
    // GUIDE — the glow points, any tap counts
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
    // TEACH — the packet shows itself, riding between them
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'You' },
        { m: 'router', x: 1.6, name: 'packet', label: 'a packet' },
      ],
      line: 'Your words ride in a packet.',
    },
    // GUIDE — point the travelling packet
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'You' },
        { m: 'router', x: 1.6, name: 'packet', label: 'a packet' },
      ],
      line: 'The packet hops toward its address.',
      act: { kind: 'point', pick: 'packet', hint: 'Tap the glowing packet.' },
    },
    // QUIZ — on the packet just shown
    {
      v: 'choose',
      options: ['A packet', 'A password', 'A cookie'],
      ok: 0,
      line: 'That envelope is called a…',
    },
    // TEACH — the server answers back
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'Client · asks' },
        { m: 'server', x: 2.2, name: 'server', label: 'Server · answers' },
      ],
      line: 'You ask. The server answers.',
    },
    // QUIZ — match the roles just labelled
    {
      v: 'match',
      pairs: [['Asks first', 'Client'], ['Answers back', 'Server']],
      line: 'Match the two roles.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['Your laptop asks, a server answers', 'A server asks, you answer', 'Nobody asks, nobody answers'],
      ok: 0,
      line: 'So who asks, who answers?',
    },
    // QUIZ — remember
    {
      v: 'choose',
      options: ['Small packets', 'One giant file', 'Longer cables'],
      ok: 0,
      line: 'Remember: the internet moves in…',
    },
  ],
};
