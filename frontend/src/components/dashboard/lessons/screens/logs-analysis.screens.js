/* Logs analysis — teach → guide → quiz.
   First the diary itself (show), then finding the 3 a.m. stranger (guide),
   then what it means — and only then the questions. The lab box keeps the
   real file: failed 3am root SSH logins from 45.33.12.8. */

export default {
  screens: [
    // TEACH — read the real diary, no failing possible
    {
      v: 'terminal',
      tasks: ['cat /var/log/auth.log'],
      line: 'The machine keeps a diary. Read it.',
    },
    // GUIDE — run it again; the stranger is in there
    {
      v: 'terminal',
      tasks: ['cat /var/log/auth.log'],
      line: 'Find the 3 a.m. stranger.',
    },
    // QUIZ — on the lines just read
    {
      v: 'choose',
      options: ['An attack attempt', 'A slow news day', 'Someone fat-fingering'],
      ok: 0,
      line: 'Those failed root logins are…',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      models: [
        { m: 'server-rack', x: 0, name: 'rack', label: 'Every machine narrates' },
      ],
      line: 'You just read one.',
      act: { kind: 'point', pick: 'rack', hint: 'Tap the glowing machine.' },
    },
    // TEACH — the folder every diary lives in
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'You' },
        { m: 'server-rack', x: 2, name: 'rack', label: '/var/log' },
      ],
      line: 'Every diary lands in one folder.',
    },
    // QUIZ — type what was just shown
    {
      v: 'type',
      accept: ['/var/log', '/var/log/'],
      line: 'Linux keeps its logs in one folder. Type it.',
    },
    // QUIZ — sort the entries you saw in the diary
    {
      v: 'match',
      pairs: [
        ['Accepted 9:02 login', 'A normal morning'],
        ['Sudo runs a command', 'Arjun at work'],
        ['3am root failures', 'An intruder knocking'],
      ],
      line: 'Sort the diary entries.',
    },
  ],
};
