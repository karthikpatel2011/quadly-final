/* Lesson: IAM and access control — cloud security track, lesson 2.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'IAM and access control',
  sections: [
    {
      kind: 'story',
      heading: 'One building, many keys',
      body: [
        'Every cloud account starts the same way: one root account that can do absolutely everything, and then a system for handing out smaller keys. That system is called IAM — Identity and Access Management.',
        'IAM answers one question all day long: who can do what to what. Who is the person or program. What is the action — read, write, delete, create. To-what is the resource — a bucket, a VM, a log.',
        'You already know authentication from the security core: proving who you are. IAM is the next half — authorization: now that we know who you are, what are you allowed to touch?',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['User', 'One named identity for a person — with a password for the console and keys for programs.'],
        ['Group', 'A bundle of users that share the same permissions — developers, auditors, interns.'],
        ['Role', 'An identity a program or service can temporarily wear — like a work badge you hand to a machine.'],
        ['Policy', 'The rule document that states allow or deny, which action, on which resource.'],
        ['Access key', 'An ID plus a secret that a program uses instead of a password. Treat it as a password.'],
        ['MFA', 'Multi-factor authentication — a second proof, usually a phone code, beyond the password.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'How an access decision happens',
      steps: [
        'A person or program sends a request: "delete the file answer-key.pdf in bucket results".',
        'The platform first asks: who are you? The credential answers — this is user intern-rahul.',
        'Then it asks: what do you want? The request names the action (delete object) and the resource (that bucket, that file).',
        'The platform collects every policy attached to that identity — on the user, the group, and any role.',
        'Any explicit deny ends it immediately — denies always win over allows.',
        'No deny but a matching allow? Permitted. No matching rule at all? Denied by default. Silence means no.',
      ],
    },
    {
      kind: 'story',
      heading: 'A policy is one JSON sentence',
      body: [
        'Strip away the syntax and every policy is one sentence: allow or deny, this action, on this resource. Written as JSON it looks like {"Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::results/*"} — allow reading objects in the results bucket, and nothing else.',
        'Read any policy aloud in that order — effect, action, resource — and it stops being scary. "Allow s3:GetObject on results/*." You can now audit the ugliest JSON in the account, because a policy that says Action: "*" on Resource: "*" is just the sentence "allow everything" wearing braces.',
      ],
    },
    {
      kind: 'analogy',
      text: 'IAM is an office ID card with a printed list of rooms. The card (identity) opens only the doors on its list (resources), only for the listed purposes (actions). The security rule is simple: print the shortest list that still lets the person work — and take the card back the day they leave.',
    },
    {
      kind: 'example',
      heading: 'Least privilege at a 12-person startup',
      body: [
        'A 12-person Mumbai startup gives every employee a full admin cloud account, "because it is faster". Then one intern\'s laptop picks up malware at a campus wifi hotspot. The malware now holds admin keys too — it can delete backups, rent expensive VMs for crypto mining, and empty the logs that would have caught it.',
        'Least privilege — every identity gets only what its job needs — is THE rule of IAM, not a nice-to-have. The intern needed read access to one bucket. That is exactly what the intern should have had, and the breach becomes a bad afternoon instead of a bad year.',
      ],
    },
    {
      kind: 'story',
      heading: 'Access keys: passwords for programs',
      body: [
        'When a script or tool needs cloud access, it does not type a password — it presents an access key: an ID plus a secret, pasted into a config file. Which means every key is a password sitting in a plain text file on someone\'s laptop.',
        'Now the famous mistake: a junior pastes the key into a public GitHub repo to "fix a bug quickly". Bots scan every public commit within minutes — researchers have measured keys compromised in under five. From that moment the key belongs to strangers. Never hardcode keys; keep them in environment variables or the tool\'s credential file, and rotate (replace) any key that ever touched a repo.',
      ],
    },
    {
      kind: 'story',
      heading: 'Park the master key, MFA everywhere',
      body: [
        'The root account is the master key: it can delete the account itself, and IAM cannot limit it. So root\'s job is to exist and do nothing. Use it once to set up, then enable MFA on it, lock those credentials away, and work daily from ordinary users. If root\'s email inbox reports a root login, that is an alarm, not a routine.',
        'MFA everywhere follows the same logic — root, admins, and every human account. A stolen password gets a thief to door one; MFA stops them there. Cloud providers make it free and five minutes to set up, so "we didn\'t get around to it" has no excuse.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'IAM answers who can do what to what — identity, action, resource.',
        'A policy is one sentence: allow or deny, plus action, plus resource. Denies beat allows; silence means deny.',
        'Least privilege is THE rule — every identity gets only what its job needs.',
        'Access keys are passwords for programs, and they leak into GitHub in minutes.',
        'Root is the master key — MFA it, park it, work from ordinary users.',
        'MFA everywhere: a stolen password stops at door one.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A senior hands you a laptop: "tell me why the reporting intern could delete last quarter\'s backups." You open the IAM console and read the intern\'s attached policies as sentences. You find Action: "*" — allow everything — copied from a template in a hurry.',
        'Your write-up is now easy: the policy grants far more than the job needs; the fix is one read-only policy scoped to the backup bucket; the check is a re-review next month. That is a real cloud security task, day one.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A request matches no allow and no deny. What happens?',
          options: ['It is allowed', 'It is denied — default deny', 'The system crashes'],
          answer: 1,
          why: 'Default deny is the ground rule: no matching allow means no access, ever.',
        },
        {
          q: 'Which policy line would you flag first in an audit?',
          options: ['"Action": "s3:GetObject"', '"Effect": "Deny"', '"Action": "*"'],
          answer: 2,
          why: 'Action "*" on any resource is "allow everything" — the opposite of least privilege.',
        },
        {
          q: 'Access keys belong…',
          options: ['Only in local config files, never committed', 'In a public GitHub repo for backup', 'Inside source code as comments'],
          answer: 0,
          why: 'Keys are passwords for programs — they live in local credential files or environment variables, never in a repo.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Who can do what to what — say it before every permission you grant.',
        'Deny beats allow; no match means deny.',
        'Policies are sentences. Read them out loud.',
        'Keys are passwords. GitHub leaks them in minutes.',
        'Root parked, MFA everywhere, least privilege always.',
      ],
    },
  ],
};
