/* Recon and enumeration — teach → guide → quiz.
   First the mapper shows up and the target appears (show), then the glow
   walks the map (guide), and only then the questions — ending on the
   permission rule. */

export default {
  screens: [
    // TEACH — the mapper, before anything else
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'attacker', x: 0, name: 'attacker', label: 'Map first' },
      ],
      line: 'Touch nothing. Learn everything.',
    },
    // TEACH — a target appears on the map
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.8, name: 'attacker', label: 'Map first' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'The target' },
      ],
      line: 'You draw the map first.',
    },
    // GUIDE — the target glows; any tap counts
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.8, name: 'attacker', label: 'Map first' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'The target' },
      ],
      line: "Mapping asks: what's even there?",
      act: { kind: 'point', pick: 'server', hint: 'Tap the glowing target.' },
    },
    // GUIDE — the mapper glows
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.8, name: 'attacker', label: 'Map first' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'The target' },
      ],
      line: 'Passive recon: just reading, just public.',
      act: { kind: 'point', pick: 'attacker', hint: 'Tap the glowing attacker.' },
    },
    // QUIZ — on the reading rule just shown
    {
      v: 'choose',
      options: ['Public information only', 'Brute force', 'Exploit code'],
      ok: 0,
      line: 'Passive recon uses…',
    },
    // QUIZ — the three questions, taught above
    {
      v: 'match',
      pairs: [
        ['Subdomains', 'what exists'],
        ['Ports', "what's open"],
        ['Tech stack', 'what runs'],
      ],
      line: 'Enumeration asks three questions.',
    },
    // QUIZ — the rule before any scan
    {
      v: 'type',
      accept: ['permission', 'explicit permission', 'written permission'],
      line: 'Before scanning anyone, you need…',
    },
    // REMEMBER — the whole discipline in one breath
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.8, name: 'attacker', label: 'Map first' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'The target' },
      ],
      line: 'Map first. Touch only with permission.',
    },
  ],
};
