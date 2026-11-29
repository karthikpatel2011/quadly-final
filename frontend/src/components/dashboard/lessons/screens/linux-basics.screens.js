/* Linux basics — the shell, files, and root. One picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'terminal',
      tasks: ['whoami', 'pwd', 'ls'],
      line: 'Talk to the machine directly.',
    },
    {
      v: 'terminal',
      tasks: ['cd /var/log', 'cat /var/log/auth.log'],
      line: 'Files answer back.',
    },
    {
      v: 'choose',
      options: ['Windows', 'Linux', 'macOS'],
      ok: 1,
      line: 'Most of the world\'s servers run:',
    },
    {
      v: 'stage',
      models: [
        { m: 'server-rack', x: 0, name: 'server-rack' },
      ],
      line: 'Racks like these power the internet.',
      act: { kind: 'tap3d', pick: 'server-rack', hint: 'Tap the server rack.' },
    },
    {
      v: 'match',
      pairs: [
        ['ls', 'list files'],
        ['cat', 'read a file'],
        ['mkdir', 'make a folder'],
      ],
      line: 'Match each command to its job.',
    },
    {
      v: 'choose',
      options: ['guest', 'sudo', 'root'],
      ok: 2,
      line: 'The all-powerful admin user is called:',
    },
    {
      v: 'type',
      accept: ['sudo'],
      line: 'Type the word that means: run as admin.',
    },
  ],
};
