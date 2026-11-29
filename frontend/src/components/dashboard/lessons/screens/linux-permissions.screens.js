/* Linux permissions — teach → guide → quiz.
   First the terminal shows the users (show), then root, rwx, and the
   gatekeeper get names (quiz + guide), one letter at a time. */

export default {
  screens: [
    // TEACH — every line is a person, no failing possible
    {
      v: 'terminal',
      tasks: ['cat /etc/passwd'],
      line: 'Every line is a user.',
    },
    // TEACH — each user owns a folder
    {
      v: 'terminal',
      tasks: ['ls /home'],
      line: 'Every user gets a home folder.',
    },
    // QUIZ — on the file just read
    {
      v: 'choose',
      options: ['arjun', 'guest', 'root'],
      ok: 2,
      line: 'The all-powerful admin user is called:',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['total control', 'faster downloads', 'pretty themes'],
      ok: 0,
      line: 'Attackers dream of root because it means:',
    },
    // QUIZ-TEACH — wrong answers just flash; seeing rwx spelled out is the lesson
    {
      v: 'choose',
      options: ['read, write, execute', 'run, write, exit', 'read, watch, exit'],
      ok: 0,
      line: 'r w x stands for:',
    },
    // QUIZ-ACTION — the letters just shown
    {
      v: 'match',
      pairs: [
        ['r', 'read'],
        ['w', 'write'],
        ['x', 'execute'],
      ],
      line: 'Each letter guards a different power.',
    },
    // GUIDE — the gatekeeper glows, tapping it is impossible to fail
    {
      v: 'stage',
      models: [
        { m: 'server-rack', x: 0, name: 'server-rack', label: 'chmod = the gatekeeper' },
      ],
      line: 'One command decides who opens what.',
      act: { kind: 'point', pick: 'server-rack', hint: 'Tap the glowing rack.' },
    },
    // QUIZ — on the name just shown
    {
      v: 'type',
      accept: ['chmod'],
      line: 'Type the command that changes permissions.',
    },
  ],
};
