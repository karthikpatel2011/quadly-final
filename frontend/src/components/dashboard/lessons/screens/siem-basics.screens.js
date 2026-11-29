/* SIEM basics — hundreds of machines, one room, your queue. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'server-rack', x: -1.8, name: 'rack' },
        { m: 'router', x: 0, z: 1, s: 0.9, name: 'router' },
        { m: 'switch', x: 1.8, name: 'switch' },
        { m: 'cloud', x: 0, z: -1.4, s: 0.9, name: 'cloud' },
      ],
      line: 'Hundreds of machines, one room.',
      act: { kind: 'tap3d', pick: 'rack', hint: 'Tap the room where it all lands.' },
    },
    {
      v: 'choose',
      options: ['Only antivirus hits', 'Logs from everywhere', 'Nothing — it deletes them'],
      ok: 1,
      line: 'A SIEM collects…',
    },
    {
      v: 'stage',
      models: [
        { m: 'attacker', x: -2, name: 'intruder' },
        { m: 'server-rack', x: 1.8, name: 'rack' },
      ],
      line: 'Even an intruder leaves diary entries.',
      act: { kind: 'tap3d', pick: 'intruder', hint: 'Tap who writes lines into the logs.' },
    },
    {
      v: 'match',
      pairs: [
        ['True positive', 'A real attack'],
        ['False positive', 'A harmless alert'],
        ['False negative', 'A missed attack'],
      ],
      line: 'Every alert gets a verdict.',
    },
    {
      v: 'choose',
      options: ['Grocery lists', 'Meeting invites', 'Alerts'],
      ok: 2,
      line: 'Your shift queue fills with…',
    },
    {
      v: 'type',
      accept: ['splunk', 'elk', 'sentinel', 'elastic', 'qradar', 'wazuh'],
      line: 'Name one SIEM tool you know.',
    },
  ],
};
