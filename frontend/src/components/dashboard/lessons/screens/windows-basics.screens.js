/* Windows basics — teach → guide → quiz.
   First the office PC shows itself (show), then the glow points it out
   (guide), and only then tools, phishing, and the terminal get tested. */

export default {
  screens: [
    // TEACH — show the office machine, no failing possible
    {
      v: 'stage',
      models: [
        { m: 'pc-tower', x: 0, name: 'office-tower', label: 'Most offices' },
      ],
      line: 'Offices run on Windows.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      models: [
        { m: 'pc-tower', x: 0, name: 'office-tower', label: 'Most offices' },
      ],
      line: 'Windows is the brain inside.',
      act: { kind: 'point', pick: 'office-tower', hint: 'Tap the glowing machine.' },
    },
    // TEACH — show the phishing scene before asking about it
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: -1.5, name: 'stranger', label: 'A stranger' },
        { m: 'pc-tower', x: 1.5, name: 'office-tower', label: 'An office PC' },
      ],
      line: 'Phishing arrives as fake, urgent email.',
    },
    // TEACH — the terminal works the same way
    {
      v: 'terminal',
      tasks: ['whoami', 'pwd'],
      line: 'Same idea: commands in, answers out.',
    },
    // QUIZ-ACTION — on the tools behind the screen
    {
      v: 'match',
      pairs: [
        ['Event Viewer', 'shows logs'],
        ['Task Manager', 'shows processes'],
        ['UAC', 'the are-you-sure popup'],
      ],
      line: 'Match each tool to its job.',
    },
    // QUIZ — on the scene just shown
    {
      v: 'choose',
      options: ['Mac owners', 'Linux users', 'Windows users'],
      ok: 2,
      line: 'Phishing scams target which users the most?',
    },
    // QUIZ — on the terminal just used
    {
      v: 'type',
      accept: ['cmd', 'cmd.exe'],
      line: 'Type the name of Windows\' terminal.',
    },
  ],
};
