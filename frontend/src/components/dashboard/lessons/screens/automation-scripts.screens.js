/* Automation and scripts — teach → guide → quiz.
   First the terminal shows itself, then read-only discipline,
   and only then the questions. */

export default {
  screens: [
    // TEACH — too many machines, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'You' },
        { m: 'cloud', x: 2, name: 'cloud', label: '1000 machines' },
      ],
      line: 'Too many machines to click.',
    },
    // TEACH — the terminal types, and that is the lesson
    {
      v: 'terminal',
      tasks: ['whoami', 'ls'],
      line: 'Scripts beat clicks at scale.',
    },
    // GUIDE — read-only commands, guided by doing
    {
      v: 'terminal',
      tasks: ['ls /var/log', 'cat /etc/passwd'],
      line: 'Read-only first, always.',
    },
    // QUIZ — on the commands just run
    {
      v: 'choose',
      options: ['read-only — safe', 'destructive', 'paid features'],
      ok: 0,
      line: 'ls, cat, whoami are…',
    },
    // TEACH — where learning scripts may never land
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Learning scripts' },
        { m: 'cloud', x: 2, name: 'cloud', label: 'Production' },
      ],
      line: 'Never practice on production.',
    },
    // QUIZ — typed, on the rule just shown
    {
      v: 'type',
      accept: ['production', 'real accounts', 'prod', 'real systems', 'live systems', 'production systems', 'live environment'],
      line: 'Never run learning scripts against…',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['read-only', 'full admin', 'delete-happy'],
      ok: 0,
      line: 'Your first scripts should be…',
    },
  ],
};
