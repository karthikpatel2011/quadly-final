/* Cloud basics — teach → guide → quiz.
   First the datacentre shows itself, then renting gets names,
   then the match, and only then the questions. */

export default {
  screens: [
    // TEACH — the three rentals, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: 'Rent it' },
        { m: 'server-rack', x: 0, name: 'rack', label: 'Run it' },
        { m: 'database', x: 2, name: 'db', label: 'Store it' },
      ],
      line: 'A datacentre, by the second.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: 'Rent it' },
        { m: 'server-rack', x: 0, name: 'rack', label: 'Run it' },
        { m: 'database', x: 2, name: 'db', label: 'Store it' },
      ],
      line: 'Start with the cloud.',
      act: { kind: 'point', pick: 'cloud', hint: 'Tap the glowing cloud.' },
    },
    // TEACH — renting gets words
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: "Other people's servers" },
        { m: 'server-rack', x: 0, name: 'rack', label: 'Your rented machines' },
        { m: 'database', x: 2, name: 'db', label: 'Your rented storage' },
      ],
      line: 'Renting beats buying.',
    },
    // QUIZ — on the idea just shown
    {
      v: 'choose',
      options: ['A weather forecast app', "Other people's servers", 'One giant supercomputer'],
      ok: 1,
      line: 'The cloud is really just…',
    },
    // TEACH — the three parts get names
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: 'VPC — private network' },
        { m: 'server-rack', x: 0, name: 'rack', label: 'VMs — compute' },
        { m: 'database', x: 2, name: 'db', label: 'Buckets — storage' },
      ],
      line: 'Three rentals, three jobs.',
    },
    // QUIZ
    {
      v: 'match',
      pairs: [['VM', 'compute'], ['bucket', 'storage'], ['VPC', 'private network']],
      line: 'Match each part to its job.',
    },
    // TEACH + GUIDE — shared responsibility, pointed
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'cloud', x: -2, name: 'cloud', label: 'Provider — the walls' },
        { m: 'database', x: 2, name: 'db', label: 'You — your settings' },
      ],
      line: 'They guard the building. You guard inside.',
      act: { kind: 'point', pick: 'db', hint: 'Tap your side of the deal.' },
    },
    // QUIZ
    {
      v: 'choose',
      options: ['the physical buildings', 'your config and data', "the provider's code"],
      ok: 1,
      line: 'Shared responsibility: you secure…',
    },
  ],
};
