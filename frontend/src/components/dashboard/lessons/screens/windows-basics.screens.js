/* Windows basics — the desktop, UAC, built-in tools, and phishing. One picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'pc-tower', x: 0, name: 'office-tower' },
      ],
      line: 'Offices run on Windows.',
      act: { kind: 'tap3d', pick: 'office-tower', hint: 'Tap the PC tower.' },
    },
    {
      v: 'choose',
      options: ['CAPTCHA', 'UAC', 'Firewall'],
      ok: 1,
      line: 'That "are you sure?" popup is called:',
    },
    {
      v: 'match',
      pairs: [
        ['Event Viewer', 'shows logs'],
        ['Task Manager', 'shows processes'],
        ['Registry', 'stores settings'],
      ],
      line: 'Match each Windows tool to its job.',
    },
    {
      v: 'type',
      accept: ['cmd', 'cmd.exe'],
      line: 'Type the name of Windows\' terminal.',
    },
    {
      v: 'terminal',
      tasks: ['whoami', 'ipconfig'],
      line: 'Same idea: commands in, answers out.',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.5, name: 'stranger' },
        { m: 'pc-tower', x: 1.5, name: 'office-tower' },
      ],
      line: 'Phishing arrives as fake, urgent email.',
      act: { kind: 'tap3d', pick: 'stranger', hint: 'Tap the attacker.' },
    },
    {
      v: 'choose',
      options: ['Mac owners', 'Linux users', 'Windows users'],
      ok: 2,
      line: 'Phishing scams target which users the most?',
    },
  ],
};
