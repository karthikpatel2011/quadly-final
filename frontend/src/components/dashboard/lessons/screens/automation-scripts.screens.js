/* Automation and scripts — the terminal, at cloud scale. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -1.5, name: 'laptop' },
        { m: 'cloud', x: 1.5, name: 'cloud' },
      ],
      line: 'One script can check a thousand machines.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap where the script starts.' },
    },
    {
      v: 'terminal',
      tasks: ['whoami', 'ls', 'cat /etc/passwd'],
      line: 'Scripts beat clicks at scale.',
    },
    {
      v: 'choose',
      options: ['only click in a console', 'audit from the terminal', 'skip the network'],
      ok: 1,
      line: 'The cloud CLI lets you…',
    },
    {
      v: 'match',
      pairs: [['list users', 'safe — read only'], ['create a user', 'changes state'], ['delete a database', 'destructive']],
      line: 'Sort every command by its danger.',
    },
    {
      v: 'choose',
      options: ['read-only', 'full admin', 'delete-happy'],
      ok: 0,
      line: 'Your first scripts should be…',
    },
    {
      v: 'type',
      accept: ['production', 'real accounts', 'prod', 'production accounts', 'real systems', 'live systems', 'production systems', 'live environment'],
      line: 'Scripts should never run against…',
    },
  ],
};
