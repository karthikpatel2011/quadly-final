/* Privilege escalation — teach → guide → quiz.
   First the ladder shows itself (show), then the glow marks low and root
   (guide), then the clues, the SOC, and the consequences. */

export default {
  screens: [
    // TEACH — two levels, one machine, nothing to fail yet
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Low user' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'root' },
      ],
      line: 'Get in low. Climb high.',
    },
    // TEACH — inside, but far from the top
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Low user' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'root' },
      ],
      line: 'Inside the door — not the vault.',
    },
    // GUIDE — root glows; any tap counts
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Low user' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'root' },
      ],
      line: 'The prize is root.',
      act: { kind: 'point', pick: 'server', hint: 'Tap the glowing server.' },
    },
    // GUIDE — the low user glows
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Low user' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'root' },
      ],
      line: 'You start at the bottom.',
      act: { kind: 'point', pick: 'attacker', hint: 'Tap the glowing attacker.' },
    },
    // QUIZ — enumeration's real job
    {
      v: 'choose',
      options: ['Optional', 'The escalation', 'A distraction'],
      ok: 1,
      line: 'On priv-esc, enumeration is…',
    },
    // QUIZ — the clues, each a ladder rung
    {
      v: 'match',
      pairs: [
        ['SUID', 'root in a file'],
        ['Sudo misconfig', 'root in a setting'],
        ['Unpatched service', 'root in a bug'],
      ],
      line: 'Three clues, one ladder.',
    },
    // QUIZ — you are never alone in there
    {
      v: 'choose',
      options: ['Nothing at all', 'The traces', 'Your face'],
      ok: 1,
      line: 'Meanwhile, the SOC sees…',
    },
    // REMEMBER — the climb has witnesses
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'attacker', label: 'Low user' },
        { m: 'server', x: 1.6, name: 'server', ry: -0.4, label: 'root' },
      ],
      line: 'Climb in labs. The traces always remember.',
    },
  ],
};
