/* Lesson: Logging and monitoring — cloud security track, lesson 4.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Logging and monitoring',
  sections: [
    {
      kind: 'story',
      heading: 'Every action leaves a receipt',
      body: [
        'In a cloud datacentre, every click and every API call — create a user, delete a bucket, stop a VM — can be written down as a receipt: who did it, what they did, when, and from which IP address.',
        'Here is the catch beginners miss. The platform is always capable of writing those receipts, but some of the important ones start switched off, for cost and noise reasons. The skill is not "the cloud logs everything for me". The skill is turning logging ON — and then actually reading what it says.',
        'You already know this instinct from your phishing and recon lessons: evidence is everything. Logs are the defender\'s evidence.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['Audit trail', 'The record of who did what, when, from where — CloudTrail is AWS\'s name for it.'],
        ['Access log', 'A record of requests that reached a service — every download, login, or page hit.'],
        ['Alarm', 'A rule that watches events and alerts a human when something rare or dangerous happens.'],
        ['Retention', 'How long logs are kept before deletion. Attackers hope your retention is short.'],
        ['Immutable (write-once) storage', 'Storage that cannot be edited or deleted before a set date — a log\'s safe home.'],
        ['SIEM', 'Security Information and Event Management — a tool that collects logs from everywhere for searching.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'Logs are a shop\'s CCTV and its gate register combined. The register (the audit trail) writes a line for every person who enters and what they carried in or out. The CCTV (access logs) shows the actual movements inside. And the night guard who only phones you when something unusual happens — that is an alarm.',
    },
    {
      kind: 'flow',
      heading: 'One log line, four answers',
      steps: [
        'Something happens: a user downloads a file from a bucket at 2:14 a.m.',
        'The platform writes an event: identity (who), action (what), timestamp (when), source IP (from where).',
        'The event lands in the audit trail and is copied to your protected log storage.',
        'You search it: show every action by this identity in the last 24 hours.',
        'The trail reconstructs the story: what they touched first, next, and last.',
        'That story becomes the incident report — the timeline, the scope, and the account to disable.',
      ],
    },
    {
      kind: 'example',
      heading: 'Ship the logs somewhere tamper-resistant',
      body: [
        'If logs live on the same account an attacker controls, they are one deletion away from gone. So the professional habit is to ship logs out — copy every event to a separate account, or a write-once (immutable) bucket that the stolen keys cannot reach or rewrite.',
        'Indian regulators push exactly this. Banking rules require payment and audit records to stay intact and unaltered for years, not days. When a regulator asks "show us what happened in March", a deleted log is a confession.',
      ],
    },
    {
      kind: 'story',
      heading: 'Attackers go for the logs first',
      body: [
        'Think like an attacker for one minute. You are inside a network. Every action you take is being written down somewhere you cannot see. Your first move is not to steal more — it is to find the logging and switch it off, so the rest of your work leaves no trail.',
        'Defenders know this, which is why the change of logging itself must be logged and alarmed. The moment someone disables a trail or empties a log group, an alarm should already be ringing. A quiet log is not a peaceful log — it is a suspicious one.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Cloud platforms log everything by default — the skill is turning it ON and reading it.',
        'Audit trails answer: who did what, when, from where.',
        'Ship logs somewhere tamper-resistant — a separate account or write-once storage.',
        'Alarms are the defender\'s tripwires, set on the rare events that matter.',
        'Attackers hunt logs first, because the trail is the evidence against them.',
      ],
    },
    {
      kind: 'example',
      heading: 'Tripwires worth setting',
      body: [
        'Root account login — this should almost never happen, so it deserves its own alarm.',
        'A new access key or a new user created — keys are an attacker\'s favourite souvenir.',
        'A bucket made public — the misconfiguration from the last lesson, caught the second it happens.',
        'Logging itself switched off, or a trail deleted — the attacker\'s first move, so alarm it loudest.',
        'An unusual bill spike — crypto-miners on your free tier burn money at 3 a.m.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'Your phone buzzes at 2 a.m.: alarm — root login, source IP in Frankfurt. Your company works from Pune. You open the audit trail and search by identity. Root logged in, created one new access key, then nothing.',
        'You disable the key, rotate root\'s password and MFA, then read backwards: what did the key touch? One bucket, read-only. You write the timeline and escalate. Because the alarm existed, you found all of this before breakfast — instead of after the attacker\'s next move.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'The first thing a careful attacker usually does is…',
          options: ['Steal every database at once', 'Post about it on social media', 'Try to disable or blind the logging'],
          answer: 2,
          why: 'The trail is the evidence. Kill the logging and the rest of the attack stays invisible — which is why log changes must be alarmed.',
        },
        {
          q: 'A CloudTrail-style audit entry tells you…',
          options: ['Who did what, when, from where', 'Only the file size', 'Only failed logins'],
          answer: 0,
          why: 'Identity, action, timestamp, source IP — the four answers every investigation starts from.',
        },
        {
          q: 'Logs are "tamper-resistant" when they are…',
          options: ['Stored on the same server', 'Copied to storage attackers cannot rewrite', 'Compressed into a ZIP file'],
          answer: 1,
          why: 'Write-once storage or a separate account means stolen keys cannot edit history.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'The platform can log everything; turning it ON and reading it is your job.',
        'One line answers four questions: who, what, when, from where.',
        'Ship logs where attackers cannot rewrite them.',
        'Tripwires: root login, new keys, public buckets, dead logs.',
        'A quiet log is a suspicious log.',
      ],
    },
  ],
};
