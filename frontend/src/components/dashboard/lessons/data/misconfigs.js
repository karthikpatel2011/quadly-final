/* Lesson: Misconfigurations — cloud security track, lesson 3.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Misconfigurations',
  sections: [
    {
      kind: 'story',
      heading: 'Nobody broke in',
      body: [
        'Here is the uncomfortable truth of cloud security: most cloud breaches are not clever. No secret 0-day, no movie-style code — just a setting someone left wrong, on a machine nobody checked.',
        'Researchers keep finding the same shortlist of mistakes: public storage buckets, admin rights for everyone, firewalls open to the world, data sitting unencrypted, logging switched off. The attacker did not defeat the cloud. The cloud was left open.',
        'That is good news for you. Config mistakes are findable, fixable, and checkable — exactly the skills this lesson builds.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['Misconfiguration', 'Any cloud setting weaker than it should be — usually a permissive default nobody changed.'],
        ['Public bucket', 'A storage container that any stranger on the internet can list or download from.'],
        ['0.0.0.0/0', 'Notation for "every IP address" — a firewall rule with this means the whole internet may connect.'],
        ['Over-permissive IAM', 'Identities granted far more power than their job needs — admin-for-everyone is the classic.'],
        ['Encryption at rest', 'Data stored on disk in encrypted form, so a stolen disk or file is unreadable without the key.'],
        ['Security group', 'The cloud firewall around a VM — a list of allowed ports and allowed source IPs.'],
      ],
    },
    {
      kind: 'compare',
      heading: 'The greatest hits, and how a scan finds them',
      rows: [
        ['Mistake', 'How a scan finds it', 'The fix'],
        ['Public storage bucket', 'Bucket policy allows principal "*" — anyone', 'Block public access at bucket and account level'],
        ['Admin-for-everyone IAM', 'Policy review shows Action "*" on many users', 'Least privilege: one scoped policy per role'],
        ['Firewall open to the world', 'Rule 0.0.0.0/0 on port 22 or 3389', 'Allow only office and VPN IP ranges'],
        ['Unencrypted data', 'Disk or bucket shows encryption disabled', 'Turn on default encryption; re-encrypt old data'],
        ['Logging switched off', 'Audit trail missing, or full of month-long gaps', 'Enable it, ship it off-account, alarm on tampering'],
      ],
    },
    {
      kind: 'flow',
      heading: 'The fix pattern, every time',
      steps: [
        'Find it: run a scan or read the console — evidence first, opinions later.',
        'Size it: what could this leak or enable? Which data, which accounts, since when?',
        'Restrict: tighten the setting — block public access, cut the policy, close the port.',
        'Verify: re-run the same scan and watch the finding disappear. No re-scan, no fix.',
        'Write it down: what was wrong, the evidence, the risk, the fix, and a re-test date.',
        'Prevent a repeat: add a guardrail or alarm so the same mistake cannot return quietly.',
      ],
    },
    {
      kind: 'analogy',
      text: 'A misconfigured cloud account is a bank vault with the heavy door left open overnight. The vault itself is world-class — steel, sensors, cameras. Nobody picked the lock; nobody had to. Security work here is not building better vaults. It is walking the corridor every night and checking that every door actually shut.',
    },
    {
      kind: 'story',
      heading: 'What a finding looks like',
      body: [
        'An audit finding is a short document with four parts: what is wrong, the evidence (a screenshot or command output), the risk in one plain sentence, and the fix with a date. No drama, no blame — the fact and the repair.',
        'Compare "someone messed up the bucket" with "the bucket results-2024 allows public reads (evidence: policy screenshot); risk: any internet user can download mark sheets; fix: public access blocked, verified by re-scan on 3 May". The second one is something a lead can act on at 9 a.m. Monday.',
      ],
    },
    {
      kind: 'example',
      heading: 'This happens in India, at scale',
      body: [
        'Security researchers and journalists have repeatedly reported Indian companies — edtechs, fintechs, government-adjacent vendors — with databases and buckets left open to the internet, holding names, phone numbers, marks, and loan details. In several cases nobody hacked anything: the data was simply readable to anyone who knew where to look.',
        'Data-protection law sharpens the risk. Under India\'s DPDP Act, leaked personal data is not just embarrassing — it is a compliance failure with penalties, and Aadhaar-linked data carries extra sensitivity. "It was only a config mistake" does not shrink the fine.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'The scan flags a bucket: institute-results-2024. Inside: name, roll number, marks, and phone number for 40,000 students. The bucket policy allows public reads. You write the finding in four lines.',
        'What: bucket institute-results-2024 is publicly readable. Evidence: policy allows principal "*" on s3:GetObject; one sample object downloaded without logging in (screenshot, names redacted). Risk: personal data of 40,000 students exposed; DPDP exposure; reputational damage to the institute. Fix: block public access today, rotate any shared links, enable access logs to see who has been reading, re-scan by Friday.',
        'If you can write that, you have already done the job — that four-line pattern is what auditors get paid to produce.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Cloud breaches are usually config mistakes, not 0-days — settings nobody checked.',
        'The greatest hits: public buckets, admin-for-everyone, 0.0.0.0/0, unencrypted data, disabled logging.',
        'Every mistake has a one-line fix: restrict, verify by re-scan, write it down.',
        'A finding = what, evidence, risk, fix — plain sentences a manager can act on.',
        'Your job is not to fear misconfigurations; it is to find them first.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: '0.0.0.0/0 in a security group rule means…',
          options: ['The whole internet may connect', 'Only your office IP may connect', 'A typo — it is an invalid value'],
          answer: 0,
          why: '0.0.0.0/0 is CIDR notation for every address. On a management port like 22, it means the world can try.',
        },
        {
          q: 'A proper audit finding always contains…',
          options: ['The name of the person to blame', 'Evidence plus a concrete fix', 'A rough guess at the risk'],
          answer: 1,
          why: 'What, evidence, risk, fix. Findings drive repairs — not blame, not vibes.',
        },
        {
          q: 'A bucket policy that allows principal "*" means…',
          options: ['Only the account owner may read', 'Policies are ignored for buckets', 'Anyone on the internet may read'],
          answer: 2,
          why: 'The star means any principal — in a bucket policy, that is the public internet.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Most cloud breaches = one wrong setting, not one clever hack.',
        'Five names to hunt: public buckets, fat IAM, open firewalls, plain data, dead logs.',
        'Fix pattern: find, size, restrict, verify, document, prevent.',
        'Write findings like a professional: what, evidence, risk, fix.',
      ],
    },
  ],
};
