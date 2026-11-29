/* Cloud logging — the trail that tells you who did what, from where. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -1.5, name: 'attacker' },
        { m: 'cloud', x: 1.5, name: 'cloud' },
      ],
      line: 'Even attackers leave trails behind.',
      act: { kind: 'tap3d', pick: 'attacker', hint: 'Tap the one leaving a trail.' },
    },
    {
      v: 'choose',
      options: ['nothing by default', 'only failures', 'everything by default'],
      ok: 2,
      line: 'Good news: the cloud logs…',
    },
    {
      v: 'choose',
      options: ['read them for fun', 'turn them off', 'slow the site down'],
      ok: 1,
      line: 'Attackers go for logs first, to…',
    },
    {
      v: 'match',
      pairs: [['root login', 'alarm — always'], ['new key created', 'alarm — verify it'], ['bucket public', 'alarm — lock down']],
      line: 'All three should wake you up.',
    },
    {
      v: 'choose',
      options: ['an incident', 'a normal Tuesday', 'good news'],
      ok: 0,
      line: 'Root login at 3am. That is…',
    },
    {
      v: 'stage',
      models: [
        { m: 'server-rack', x: -1.5, name: 'rack' },
        { m: 'cloud', x: 1.5, name: 'cloud' },
      ],
      line: 'Who did what, from where.',
      act: { kind: 'tap3d', pick: 'cloud', hint: 'Tap where the answers live.' },
    },
  ],
};
