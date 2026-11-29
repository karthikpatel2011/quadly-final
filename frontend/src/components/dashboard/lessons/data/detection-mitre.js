/* Lesson: Threat detection and MITRE ATT&CK (SOC track).
   Pure data — the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Threat detection and MITRE ATT&CK',
  sections: [
    {
      kind: 'story',
      heading: 'A rule that says "this pattern is bad"',
      body: [
        'Last lesson, the SIEM handed you alerts. This lesson asks who wrote the rules behind them — and the answer is: analysts, like the one you are becoming.',
        'A detection is simply a rule that says "this pattern is bad". The pattern can be a count — five failed logins in ten minutes from one IP. Or a contradiction — the same account logging in from Chennai and Berlin within one hour. That one is called impossible travel, and it usually means stolen credentials.',
        'The rule watches the event stream and fires when its pattern appears. Writing rules well, and naming what they catch, is the detection craft of the SOC.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words of the detection trade',
      items: [
        ['Detection rule', 'A condition on events — "if this pattern appears, alert". The SIEM\'s tripwire.'],
        ['Threshold', 'The number a rule counts to before firing, such as 5 failed logins in 10 minutes.'],
        ['Impossible travel', 'One account logging in from two distant places too fast to travel between.'],
        ['Alert fatigue', 'The numbness analysts get from too many bad alerts — the reason rules must be tuned.'],
        ['MITRE ATT&CK', 'A free, public encyclopedia of how real attackers operate, stage by stage.'],
        ['Technique', 'One named entry in ATT&CK — a specific way attackers reach a goal, like Create Account.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'How a detection is born',
      steps: [
        'Start from normal: study a week of clean logs, so the rule matches bad and not just different.',
        'Name the bad pattern: five failed logins in ten minutes from one source, for example.',
        'Write it as a plain condition: IF five failed logins in 10 minutes from one IP, THEN raise an alert.',
        'Replay it against last month\'s stored logs to see what it would have caught.',
        'Tune: raise the threshold or add exceptions until harmless events stop firing it.',
        'Deploy, then watch: every match lands in the analyst queue for judgement.',
        'Review it monthly — attackers change their behaviour, so rules change too.',
      ],
    },
    {
      kind: 'story',
      heading: 'False positives eat the shift',
      body: [
        'A rule set too tight fires at every backup job and every morning login rush. If it cries wolf all night, the analyst starts skimming — and one night, a real alert gets skimmed past. That failure mode is alert fatigue, and it is how breaches hide inside busy queues.',
        'So rules are tuned, not just written. Thresholds move up, exceptions get added, noisy rules get rewritten. A quiet rule that fires rarely and correctly is worth ten that fire hourly.',
      ],
    },
    {
      kind: 'flow',
      heading: 'How attackers move, stage by stage',
      steps: [
        'Initial access: they get in first — a phishing click, a stolen password, an exposed server.',
        'Persistence: they make sure they survive a reboot — new accounts, new scheduled tasks.',
        'Privilege escalation: they climb from ordinary user to admin.',
        'Lateral movement: they hop from the first machine toward the valuable ones.',
        'Collection and exfiltration: they gather the data and send it out.',
        'Impact: encrypt, delete, or extort — the moment the attack finally becomes visible.',
      ],
    },
    {
      kind: 'example',
      body: [
        'The alert reads: "New account added to the administrators group at 03:10, by user svc-helpdesk". A new admin, at 03:10, created by a service account. That pattern is bad.',
        'Now map it. ATT&CK calls account creation the technique Create Account (T1136), and it sits under the stage called Persistence — attackers add accounts so they can walk back in later. In the ticket you write one line: "Persistence — T1136".',
        'That line does three things. It tells the next analyst the stage of the attack. It lets everyone look up what attackers typically do before and after. And it makes you speak the language every SOC, report, and interview uses.',
      ],
    },
    {
      kind: 'analogy',
      text: 'A police station keeps files on how known thieves work: cutting the back fence, wearing delivery uniforms, copying the gate key. When a new burglary arrives, the officer does not start from zero — she matches the method to a file, and the file tells her what such thieves usually do next. MITRE ATT&CK is that file cabinet for cyber attackers: free, public, and kept current with real incidents.',
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'A detection is a rule: this pattern is bad, so alert.',
        'Untuned rules burn the shift — tune thresholds and exceptions until they fire true.',
        'MITRE ATT&CK maps attacker behaviour stage by stage, from initial access to impact.',
        'Mapping an alert to a technique (like T1136, Create Account) is how the industry speaks.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'Your lead says: "Users are dumping files somewhere. Write me the rule." The pattern to catch: any single account reading 1000 files within one hour.',
        'In plain English: IF one account reads more than 1000 files in any 60-minute window, AND the account is not on the exceptions list, THEN raise a medium-severity alert. The exceptions matter — the nightly backup service reads thousands of files by design, so it goes on the list or the rule fires every night at 02:00.',
        'Notice what you just wrote: a count, a window, an exception, a severity. That is a real detection rule, stated in words anyone can audit.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'MITRE ATT&CK is best described as…',
          options: ['An antivirus product', 'An encyclopedia of attacker tactics and techniques', 'A password vault'],
          answer: 1,
          why: 'ATT&CK is a free public catalogue of how attackers actually operate, stage by stage.',
        },
        {
          q: '"New admin account created at 03:10" maps to which ATT&CK stage?',
          options: ['Exfiltration', 'Reconnaissance', 'Persistence'],
          answer: 2,
          why: 'Creating accounts is the Create Account technique (T1136) under Persistence — a way back in later.',
        },
        {
          q: 'A rule fires every night at 02:00 on the backup job. The fix is…',
          options: ['Add the backup account as an exception', 'Ignore alerts at night', 'Delete the rule'],
          answer: 0,
          why: 'Tuning means exceptions for expected behaviour — deleting the rule would blind you to real mass reads.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'A detection is a rule: count, window, exception, severity.',
        'Tuned rules protect the shift; alert fatigue hides real attacks.',
        'ATT&CK is the map — initial access, persistence, escalation, lateral movement, exfiltration, impact.',
        'Name the technique in the ticket; T-numbers are the industry language.',
      ],
    },
  ],
};
