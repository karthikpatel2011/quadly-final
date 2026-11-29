/* Wireshark lab — teach → guide → quiz.
   First the watcher is shown on your laptop, then rows and rules appear,
   and only then the questions. Framed honestly: run it on your own machine. */

export default {
  screens: [
    // TEACH — the watcher, shown living on your laptop
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'Wireshark' },
        { m: 'switch', x: 1.8, name: 'wire', label: 'your wire' },
      ],
      line: 'Wireshark watches your wire.',
    },
    // GUIDE — point the watcher
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'Wireshark' },
        { m: 'switch', x: 1.8, name: 'wire', label: 'your wire' },
      ],
      line: 'The watcher lives on your laptop.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing laptop.' },
    },
    // TEACH — every passing packet becomes a row
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'rows of packets' },
        { m: 'switch', x: 1.8, name: 'wire', label: 'your wire' },
      ],
      line: 'Every passing packet appears as a row.',
    },
    // QUIZ — on the rows just shown
    {
      v: 'choose',
      options: ['A packet that passed', 'A password typed', 'A program installed'],
      ok: 0,
      line: 'A row appears for every…?',
    },
    // TEACH — the permission rule, shown honestly
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'your laptop' },
        { m: 'attacker', x: 1.8, name: 'stranger', label: "a stranger's wire" },
      ],
      line: "Watching someone else's wire is spying.",
    },
    // QUIZ — on the rule just shown
    {
      v: 'choose',
      options: ['Own or have permission to use', 'Find open at a café', 'Feel like exploring'],
      ok: 0,
      line: 'Capture only on networks you…?',
    },
    // TEACH — the filter idea, before typing it
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2.2, name: 'laptop', label: 'filter: http' },
        { m: 'switch', x: 1.8, name: 'wire', label: 'your wire' },
      ],
      line: 'A filter keeps only web packets.',
    },
    // QUIZ — type the filter just shown
    {
      v: 'type',
      accept: ['http'],
      line: 'Want only web traffic? Type…',
    },
    // GUIDE — the filtered view
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: 0, name: 'laptop', label: 'only http rows' },
      ],
      focus: 'laptop',
      line: 'Only the web packets remain.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing filtered view.' },
    },
    // QUIZ — remember
    {
      v: 'choose',
      options: ['On your own computer', "On a stranger's laptop", 'Inside this lesson only'],
      ok: 0,
      line: 'Remember: capture on your own machine.',
    },
  ],
};
