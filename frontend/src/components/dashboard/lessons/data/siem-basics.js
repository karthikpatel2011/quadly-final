/* Lesson: SIEM basics (SOC track).
   Pure data — the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'SIEM basics',
  sections: [
    {
      kind: 'story',
      heading: 'Five hundred diaries, one room',
      body: [
        'Last lesson you read one diary: one machine\'s auth.log. Now zoom out. A bank does not run one machine. It runs hundreds of servers, thousands of staff laptops, firewalls, and switches — each writing its own diary in its own format.',
        'No analyst can open five hundred diaries a night. So the logs come to you instead. A SIEM — Security Information and Event Management system — is the room where every machine\'s logs arrive, get cleaned up, and turn into a queue of alerts.',
        'The SIEM does not replace the analyst. It does the fetching and the filtering, so you can do the thinking.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words of the SIEM room',
      items: [
        ['SIEM', 'Security Information and Event Management — one system that collects logs from everywhere and raises alerts.'],
        ['Collector', 'A small agent or forwarder on each machine that ships its logs to the SIEM.'],
        ['Normalisation', 'Translating logs from different formats into one common shape — same fields, same time zone.'],
        ['Correlation', 'Linking related events across machines into one story — many small events become one alert.'],
        ['Alert', 'A notification the SIEM raises when a rule matches the logs. This is what fills your queue.'],
        ['Dashboard', 'A live screen of charts and counts — the pulse of the network at a glance.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Inside the SIEM: collect, normalise, correlate, alert',
      steps: [
        'Collect: a small collector on every machine ships its logs to the SIEM as they are written.',
        'Normalise: the SIEM translates every log into one common shape — timestamp, source, user, action, result.',
        'Store: the clean events are indexed, so a search across five hundred machines returns in seconds.',
        'Correlate: rules watch the stream and link events — five failed logins on one host from one IP become one event.',
        'Alert: when a rule matches, the SIEM raises an alert and drops it into the analyst\'s queue.',
        'Triage: you open the alert, judge it, and close it or escalate it.',
      ],
    },
    {
      kind: 'story',
      heading: 'Your queue is alerts, not logs',
      body: [
        'Here is the mental shift for a new analyst: you do not read logs all day. The SIEM reads the logs. You read alerts — its shortlist of moments that looked wrong.',
        'A shift looks like this. You log in and open the queue: thirty alerts waiting, each with a name, a severity, and the raw events behind it. You work top to bottom. Open one, check the evidence, decide true or false, write one line of reasoning, move on. Above the queue, the dashboard shows the pulse — login failures by hour, top source IPs, attacks blocked.',
        'An honest shift: most alerts you close will be false positives. That is not failure — that is the filter doing its job.',
      ],
    },
    {
      kind: 'compare',
      heading: 'True positive vs false positive',
      rows: [
        ['Meaning', 'A real bad event fired the rule', 'A harmless event fired the rule'],
        ['Example', '500 failed logins from an unknown IP', 'A backup job copying 900 files every night'],
        ['Your action', 'Escalate — it becomes an incident', 'Close it, note why it was benign'],
        ['Cost if missed', 'A breach', 'A little time'],
        ['Honest ratio', 'A new SIEM fires mostly false positives', 'Tuning slowly pushes the ratio your way'],
      ],
    },
    {
      kind: 'analogy',
      text: 'A railway control room. Hundreds of signals, points, and track circuits across the division all report into one panel, and one controller watches the panel — not the tracks. When two signals contradict each other, the panel lights up and the controller decides. The SIEM is that panel for a network: every machine reports in, contradictions light up, and you are the controller on duty.',
    },
    {
      kind: 'example',
      body: [
        'Think of how a bank spots UPI fraud. Every transaction in the city is a log event. No human reads them all, but rules watch the stream: a card used in Pune and Delhi within one hour, a sudden burst of transfers at 04:00. Each match raises an alert, and a fraud analyst judges it — genuine customer travelling, or theft in progress.',
        'A SOC shift is the same job with servers instead of rupees. The SIEM collects events from every machine, rules flag the wrong-looking ones, and you judge the flagged. The skill you are building is judgement under a queue.',
      ],
    },
    {
      kind: 'story',
      heading: 'The tools have names',
      body: [
        'Splunk, the ELK stack (Elasticsearch, Logstash, Kibana), and Microsoft Sentinel are the names you will meet in Indian SOCs most often. Their screens differ, but the ideas do not: collect, normalise, correlate, alert.',
        'That is the good news for a beginner. You are not learning five products; you are learning one pattern that five products repeat. Learn it on any one of them, and the skill transfers on day one of the next job.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'A SIEM is the room where every machine\'s logs arrive and become alerts.',
        'Collect → normalise → correlate → alert. Memorise the pipeline.',
        'You work alerts, not logs — judgement is the job.',
        'True positive: real. False positive: harmless. Most alerts are the second kind.',
        'Splunk, ELK, Sentinel — different screens, same one pattern.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'First morning on the queue. Thirty alerts are waiting: "brute force suspected" on one host, "impossible travel" on a VPN account, "new service installed" on a server. You do not start by opening logs on five hundred machines.',
        'You start at the top. Open the first alert, read the events the SIEM attached, decide true or false, write one line of reasoning, close or escalate, next. By lunch you have cleared fifteen and found one worth escalating. That is a good shift.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'What lands in the analyst\'s queue?',
          options: ['Raw logs from every machine', 'Nothing — you search everything yourself', 'Alerts raised by correlation rules'],
          answer: 2,
          why: 'The SIEM reads the logs; you work its shortlist of alerts.',
        },
        {
          q: 'A known backup job copying 900 files at 02:00 fires a rule. Most likely a…',
          options: ['True positive', 'False positive', 'Power cut'],
          answer: 1,
          why: 'A known, expected job firing a rule is a false positive — close it and note why.',
        },
        {
          q: 'The SIEM pipeline in order is…',
          options: ['Collect, normalise, correlate, alert', 'Alert, collect, delete, panic', 'Normalise, collect, reboot, correlate'],
          answer: 0,
          why: 'Logs are collected, normalised into one shape, correlated by rules, and raised as alerts.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'The SIEM is the room where scattered logs become one queue.',
        'Collect → normalise → correlate → alert.',
        'You judge alerts; the SIEM reads logs.',
        'Most alerts are false positives — closing them calmly is real work.',
      ],
    },
  ],
};
