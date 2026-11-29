/* Recon and enumeration — map it before you touch it. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.8, name: 'attacker' },
        { m: 'laptop', x: 1.6, name: 'laptop' },
      ],
      line: 'Map it before you touch it.',
      act: { kind: 'tap3d', pick: 'attacker', hint: 'Tap the one mapping first.' },
    },
    {
      v: 'choose',
      options: ['Public information only', 'Brute force', 'Exploit code'],
      ok: 0,
      line: 'Passive recon uses…',
    },
    {
      v: 'match',
      pairs: [
        ['Subdomains', "what exists"],
        ['Ports', "what's open"],
        ['Tech stack', 'what it runs'],
      ],
      line: 'Enumeration asks three questions.',
    },
    {
      v: 'choose',
      options: ['The admin password', 'Hidden pages', 'Credit card numbers'],
      ok: 1,
      line: 'robots.txt shows…',
    },
    {
      v: 'type',
      accept: ['permission', 'explicit permission', 'written permission'],
      line: 'Before scanning anyone, you need…',
    },
  ],
};
