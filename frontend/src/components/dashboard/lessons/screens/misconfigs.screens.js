/* Cloud misconfigurations — the cloud was fine; the settings were not. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'cloud', x: -1.5, name: 'cloud' },
        { m: 'attacker', x: 1.5, name: 'attacker' },
      ],
      line: 'Cloud platforms start locked. Settings open doors.',
      act: { kind: 'tap3d', pick: 'attacker', hint: 'Tap who walks through open settings.' },
    },
    {
      v: 'match',
      pairs: [['public bucket', 'data leak'], ['admin for everyone', 'over-permissive'], ['open port 0.0.0.0/0', 'exposed']],
      line: 'Three settings that sink clouds.',
    },
    {
      v: 'choose',
      options: ['brute-force attacks', 'zero-day malware', 'config mistakes'],
      ok: 2,
      line: 'Most cloud breaches are…',
    },
    {
      v: 'stage',
      models: [
        { m: 'cloud', x: -1.5, name: 'cloud' },
        { m: 'database', x: 1.5, name: 'db' },
      ],
      line: 'The data was public all along.',
      act: { kind: 'tap3d', pick: 'db', hint: 'Tap what anyone could read.' },
    },
    {
      v: 'type',
      accept: ['public', 'public bucket', 'open', 'open to the world', 'public-facing'],
      line: 'One word a bucket should never be.',
    },
    {
      v: 'choose',
      options: ['blame the provider', 'scan your own config first', 'wait for auditors'],
      ok: 1,
      line: 'The fix pattern is…',
    },
  ],
};
