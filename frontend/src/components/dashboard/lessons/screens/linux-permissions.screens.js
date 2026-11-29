/* Linux permissions — users, rwx, and why attackers chase root. One picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'terminal',
      tasks: ['cat /etc/passwd', 'ls /home'],
      line: 'Every name is a user.',
    },
    {
      v: 'choose',
      options: ['erase', 'execute', 'exit'],
      ok: 1,
      line: 'rwx means read, write, and:',
    },
    {
      v: 'match',
      pairs: [
        ['r', 'read'],
        ['w', 'write'],
        ['x', 'execute'],
      ],
      line: 'Each letter guards a different power.',
    },
    {
      v: 'choose',
      options: ['total control', 'faster downloads', 'pretty themes'],
      ok: 0,
      line: 'Attackers dream of root because it means:',
    },
    {
      v: 'type',
      accept: ['chmod'],
      line: 'Type the command that changes permissions.',
    },
    {
      v: 'terminal',
      tasks: ['ls /etc', 'cat /etc/passwd'],
      line: 'Permissions are walls — learn them.',
    },
  ],
};
