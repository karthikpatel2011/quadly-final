/* Privilege escalation — climbing from low user to root. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['Root already', 'The owner', 'A low user'],
      ok: 2,
      line: 'You are in. You are…',
    },
    {
      v: 'match',
      pairs: [
        ['SUID', 'linux privesc'],
        ['Sudo misconfig', 'linux privesc'],
        ['Unpatched service', 'windows privesc'],
      ],
      line: 'Each weakness has its ladder.',
    },
    {
      v: 'choose',
      options: ['Optional', 'The escalation', 'A distraction'],
      ok: 1,
      line: 'On priv-esc, enumeration is…',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4 },
      ],
      line: 'Climb quietly — traces remain.',
      act: { kind: 'tap3d', pick: 'server', hint: 'Tap where you climb.' },
    },
  ],
};
