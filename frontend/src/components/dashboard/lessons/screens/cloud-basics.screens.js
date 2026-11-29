/* Cloud basics — renting computers by the second, felt. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'cloud', x: -2, name: 'cloud' },
        { m: 'server-rack', x: 0, name: 'rack' },
        { m: 'database', x: 2, name: 'db' },
      ],
      line: 'Rent a datacentre by the second.',
      act: { kind: 'tap3d', pick: 'cloud', hint: 'Tap the cloud you rent.' },
    },
    {
      v: 'choose',
      options: ['A weather forecast app', "Other people's servers", 'One giant supercomputer'],
      ok: 1,
      line: 'The cloud is really just…',
    },
    {
      v: 'match',
      pairs: [['VM', 'compute'], ['bucket', 'storage'], ['VPC', 'private network']],
      line: 'Match each part to its job.',
    },
    {
      v: 'choose',
      options: ['A billing plan', 'A data centre in Japan', 'An AWS region'],
      ok: 2,
      line: 'Mumbai is a real…',
    },
    {
      v: 'stage',
      models: [
        { m: 'pc-tower', x: -1.5, name: 'tower' },
        { m: 'cloud', x: 1.5, name: 'cloud' },
      ],
      line: 'The hardware you never had to buy.',
      act: { kind: 'tap3d', pick: 'cloud', hint: 'Tap what replaced the hardware.' },
    },
    {
      v: 'choose',
      options: ['their config and data', 'the physical buildings', "the provider's code"],
      ok: 0,
      line: 'Shared responsibility: the customer secures…',
    },
  ],
};
