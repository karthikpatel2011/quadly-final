/* Lesson: Incident response steps (SOC track).
   Pure data — the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Incident response steps',
  sections: [
    {
      kind: 'story',
      heading: 'Managed, not improvised',
      body: [
        'The alert was true. Ransomware is encrypting a lab machine, or an outsider is logged in as a staff account. In that moment, the difference between a professional and a panicking beginner is simple: the professional follows the script.',
        'That script is incident response — usually shortened to IR. The steps are fixed and the order is fixed. Every SOC, bank, and startup runs some version of them. Incidents are managed, not improvised.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words of the IR room',
      items: [
        ['Incident', 'A confirmed event that harms or threatens the organisation — more than one odd line in a log.'],
        ['Playbook', 'The pre-written checklist for one incident type, so nobody invents steps under pressure.'],
        ['Containment', 'Stopping the spread now — cutting access before studying anything.'],
        ['Eradication', 'Removing the attacker and their tools — malware, rogue accounts, and the way in.'],
        ['Evidence', 'What you preserve to prove what happened: screenshots, logs, the machine itself.'],
        ['Postmortem', 'The after-incident review asking what failed and what the org will change.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'The six steps, in plain words',
      steps: [
        'Prepare: before anything happens — playbooks written, contacts listed, backups tested. The step that decides everything else.',
        'Identify: confirm it is real. What is affected, since when, how bad — answer before acting widely.',
        'Contain: stop the spread now. Pull the cable, disable the account, block the IP.',
        'Eradicate: remove the cause — the malware, the attacker\'s account, the hole they came in through.',
        'Recover: restore from clean backups, rotate passwords, and watch closely for the attacker\'s return.',
        'Lessons learned: the postmortem. What failed, what worked, and what changes this week.',
      ],
    },
    {
      kind: 'story',
      heading: 'Contain first, curiosity later',
      body: [
        'Everything in you will say: investigate, click around, find out how they got in. Resist it. While you browse, the attacker may still be inside — watching your moves and spreading further.',
        'Containment comes first. Unplug the network cable or switch off its Wi-Fi. Disable the compromised account. Block the source IP. Curiosity can wait an hour; the disk and the logs will still be there, preserved, once the machine is cut off.',
        'The order is not bureaucracy. It is the difference between one machine with ransomware and a whole floor of them.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Evidence: what to do, what never to do',
      rows: [
        ['The screen', 'Photograph the message, the clock, the open windows', 'Never close, click, or "tidy up" the screen'],
        ['The machine', 'Disconnect the network cable; keep it powered as the playbook says', 'Never run random scans or delete files yourself'],
        ['The account', 'Disable the affected account in the directory', 'Never reply to the attacker or forward the note around'],
        ['Your notes', 'Write what you saw with exact times', 'Never trust memory — record it as you see it'],
      ],
    },
    {
      kind: 'analogy',
      text: 'A casualty ward in a hospital. When the ambulance arrives, nobody starts with a full diagnosis — they stop the bleeding first, because a patient who bleeds out cannot be diagnosed at all. Containment is stopping the bleeding. Eradication and recovery are the diagnosis and the repair. Curiosity about the cause comes after the patient is stable.',
    },
    {
      kind: 'example',
      body: [
        'A bank SOC handles a phishing incident: one employee clicked, one mailbox was read, the account was reset within the hour. The fire is out. The postmortem is where the value gets collected.',
        'The meeting asks four questions. How did the mail get past the filter? Why did detection take two hours? What worked? Which one change prevents a repeat? The output is concrete: a rule blocking that sender for all 40,000 employees, MFA pushed to the team that lacked it, the playbook updated with what was learned.',
        'That document gets reused for years — in audits, in training, in the next incident. The postmortem is the org\'s memory, not a file for the bin.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Incidents are managed through six fixed steps, never improvised at 03:00.',
        'Prepare → Identify → Contain → Eradicate → Recover → Lessons learned.',
        'Contain first: pull the cable, disable the account. Curiosity can wait.',
        'Preserve evidence — screenshot, note the time, touch nothing you need not touch.',
        'The postmortem turns one incident into next quarter\'s defences.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'You walk into the lab and a computer shows a ransom note: your files are encrypted, pay in crypto. Your first three moves, in order.',
        'One: disconnect the machine from the network — pull the cable or kill its Wi-Fi. Ransomware spreads over the network, so you cut its road first. Do not shut it down unless the playbook says so; a powered-on machine holds evidence.',
        'Two: touch nothing else. Do not click the note, do not run scans, do not reply. Photograph the screen and the system clock with your phone, and note the exact time you found it.',
        'Three: escalate. Call your incident lead with the machine name, the time, and the photo. They start the playbook while you help scope — checking which other lab machines show the same note.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'You confirm ransomware on a lab PC. Your very first move is…',
          options: ['Run a full antivirus scan', 'Disconnect it from the network', 'Open the note to read the demands'],
          answer: 1,
          why: 'Containment first — cut the network so it cannot spread, before any investigation.',
        },
        {
          q: 'Which step comes immediately after Contain?',
          options: ['Eradicate', 'Recover', 'Identify'],
          answer: 0,
          why: 'The order is Prepare, Identify, Contain, Eradicate, Recover, Lessons learned.',
        },
        {
          q: 'The postmortem exists to…',
          options: ['Blame the one person who clicked', 'Decide what the org will change', 'Close the ticket faster'],
          answer: 1,
          why: 'It is the org\'s memory — concrete changes, not a hunt for someone to blame.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Contain first, diagnose later — the bleeding stops before the mystery is solved.',
        'The six steps are the same at every SOC; learn them once, use them everywhere.',
        'Write everything down with times; memory is not evidence.',
      ],
    },
  ],
};
