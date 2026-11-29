/* Cert prep — teach → guide → quiz.
   First the badge shows itself, then the ladder,
   and only then the questions. */

export default {
  screens: [
    // TEACH — the badge, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: 0, name: 'laptop', label: 'The badge' },
      ],
      line: 'Certs open HR doors.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: 0, name: 'laptop', label: 'The badge' },
      ],
      line: 'No degree? The badge speaks.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing laptop.' },
    },
    // TEACH — the three steps get names
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'learn', label: 'Learn — a course' },
        { m: 'phone', x: 0, name: 'drill', label: 'Drill — practice tests' },
        { m: 'pc-tower', x: 2, name: 'prove', label: 'Prove — the exam' },
      ],
      line: 'Learn. Drill. Prove.',
    },
    // QUIZ — on the ladder just shown
    {
      v: 'match',
      pairs: [['learn', 'a course'], ['drill', 'practice tests'], ['prove', 'the exam']],
      line: 'The three-step ladder to certified.',
    },
    // TEACH — cheap beats expensive
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'videos', label: 'Free videos' },
        { m: 'phone', x: 2, name: 'drills', label: 'Practice tests' },
      ],
      line: 'Free videos and drills beat bootcamps.',
    },
    // QUIZ — on the idea just shown
    {
      v: 'choose',
      options: ['a ₹50,000 bootcamp', 'free videos + practice tests', 'buying every book'],
      ok: 1,
      line: 'Cheapest prep that actually works?',
    },
    // TEACH — the beginner badge gets its name
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: 0, name: 'secplus', label: 'Security+' },
      ],
      line: 'Most beginners start here.',
    },
    // QUIZ — typed, on the name just shown
    {
      v: 'type',
      accept: ['security+', 'security plus', 'comptia security+', 'comptia security plus', 'securityplus'],
      line: 'The exam most beginners start with?',
    },
  ],
};
