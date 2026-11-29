/* Linux basics — teach → guide → quiz.
   First the shell shows you and your files (show), then the rack gets a
   name (guide), and only then the questions. */

export default {
  screens: [
    // TEACH — the shell answers, no failing possible
    {
      v: 'terminal',
      tasks: ['whoami', 'pwd'],
      line: 'This is you, this is where you are.',
    },
    // TEACH — look around
    {
      v: 'terminal',
      tasks: ['ls'],
      line: 'This is what\'s here.',
    },
    // GUIDE — the rack glows, tapping it is impossible to fail
    {
      v: 'stage',
      models: [
        { m: 'server-rack', x: 0, name: 'server-rack', label: 'Linux runs here' },
      ],
      line: 'Racks like these run Linux.',
      act: { kind: 'point', pick: 'server-rack', hint: 'Tap the glowing rack.' },
    },
    // QUIZ — on the idea just shown
    {
      v: 'choose',
      options: ['Windows', 'Linux', 'macOS'],
      ok: 1,
      line: 'Most of the world\'s servers run:',
    },
    // QUIZ-ACTION — the commands just used
    {
      v: 'match',
      pairs: [
        ['ls', 'list files'],
        ['cat', 'read a file'],
        ['mkdir', 'make a folder'],
      ],
      line: 'Match each command to its job.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['guest', 'sudo', 'root'],
      ok: 2,
      line: 'The all-powerful admin user is called:',
    },
    // QUIZ
    {
      v: 'type',
      accept: ['sudo'],
      line: 'Type the word that means: run as admin.',
    },
  ],
};
