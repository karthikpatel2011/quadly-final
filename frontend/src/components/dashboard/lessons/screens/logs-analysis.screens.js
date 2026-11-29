/* Logs analysis — the auth.log diary, read on shift. The lab box keeps
   the real file: failed 3am root SSH logins from 45.33.12.8. */
export default {
  screens: [
    {
      v: 'terminal',
      tasks: ['ls /var/log', 'cat /var/log/auth.log'],
      line: "Logs are the machine's diary.",
    },
    {
      v: 'choose',
      options: ['Perfectly normal', 'Suspicious', 'A DNS error'],
      ok: 1,
      line: 'Three in the morning. Root. Failing. This is…',
    },
    {
      v: 'type',
      accept: ['/var/log', '/var/log/'],
      line: 'Linux keeps its logs in one folder. Type it.',
    },
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'pc-tower', x: 0, z: 0.6, name: 'pc' },
        { m: 'server-rack', x: 2, name: 'rack' },
      ],
      line: 'Every machine narrates.',
      act: { kind: 'tap3d', pick: 'rack', hint: 'Tap the machine whose diary you just read.' },
    },
    {
      v: 'choose',
      options: ['An attack attempt', 'A slow news day', 'Someone fat-fingering'],
      ok: 0,
      line: 'Five hundred root failures from one IP is…',
    },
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
