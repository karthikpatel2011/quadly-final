/* Lesson: Report writing and CVSS (attacker track). Pure data. */

export default {
  title: 'Report writing and CVSS',
  sections: [
    {
      kind: 'story',
      heading: 'The document is the product',
      body: [
        'Here is the truth nobody tells beginners: the client did not pay for hacking. They paid for the document. You could break into every server in scope, and if it never reaches the client as clear writing with proof and fixes, the engagement failed. Exploits fade; the report stays.',
        'A pentest report has four parts, ordered by who reads them: executive summary, findings, remediation, evidence. Learn to write all four and you are employable. Writing, not hacking, is the actual job skill.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Report vocabulary',
      items: [
        ['Executive summary', 'One page for the boss: what was tested, the overall risk, zero jargon.'],
        ['Finding', 'One vulnerability, fully described: what it is, where it lives, how you proved it, what it costs.'],
        ['Remediation', 'The fix section: exactly how to repair each finding, in the developer\'s language.'],
        ['Evidence', 'Your receipts: screenshots, request-response pairs, command output. Proof, not vibes.'],
        ['PoC (proof of concept)', 'The smallest demonstration that a bug is real — one crafted request, not a wrecking ball.'],
        ['CVSS', 'Common Vulnerability Scoring System — a 0-10 severity score built from exploitability plus impact.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Anatomy of a report, top to bottom',
      steps: [
        'Executive summary first, for the boss: what you tested, how bad it is overall, one sentence per theme, no jargon.',
        'Findings next, worst first. Each states what the bug is and where it lives.',
        'Every finding shows its proof: the request that triggered it, the response that confirmed impact.',
        'Every finding states impact in business words — data stolen, money lost, trust broken.',
        'Remediation follows each finding: parameterised queries, upgrade to version X, enable MFA.',
        'Evidence appendix last: the screenshots and raw output backing every claim you made.',
        'The test of a good report: the client can reproduce, understand and fix every line without calling you.',
      ],
    },
    {
      kind: 'story',
      heading: 'CVSS in plain words',
      body: [
        'Findings need a severity everyone agrees on, and that is CVSS: a score from 0 to 10 built from two questions. How easily can it be exploited? How much damage does it do? Easy exploit plus total data loss lands near 10. Hard exploit, minor annoyance lands near 2.',
        'Read scores like a priority queue. A 9.8 on a payment checkout is panic — patch tonight. A 3.1 on a missing security header is a ticket — fix it in the next sprint. Most teams treat 7 and above as urgent, 4 to 6 as planned work, under 4 as backlog.',
      ],
    },
    {
      kind: 'example',
      body: [
        'Your lab test of a shop finds two bugs. SQL injection on the checkout, trivially exploitable, exposing the whole customers table: CVSS lands around 9.1. A verbose error page leaking the framework version: around 3.1. The report puts the first on page one and the second near the end — the scores decide the reading order.',
        'The same fact reaches two audiences in one document. The boss reads "critical — fix tonight" in the executive summary. The engineer reads "CVSS 9.1, SQL injection in /checkout" in the findings. Same truth, translated twice.',
      ],
    },
    {
      kind: 'compare',
      heading: 'A finding, part by part — your template',
      rows: [
        ['Part', 'Question it answers', 'Example line'],
        ['Title', 'What is broken, and where?', 'SQL injection in login — /login (roll parameter)'],
        ['Description', 'What is the weakness?', 'User input is pasted into a SQL query without parameterisation'],
        ['Proof', 'How did you prove it?', 'Request with \' OR 1=1 -- returned the admin dashboard; screenshot attached'],
        ['Impact', 'Why should the client care?', 'Attackers can read or alter the entire students table without credentials'],
        ['Remediation', 'How do they fix it?', 'Use parameterised queries; validate input; add rate limiting'],
      ],
    },
    {
      kind: 'scenario',
      body: [
        'The lab test is over; the report is due. You open a blank page and write the checkout injection finding: title, description, proof with the Burp request pasted in, impact in business words, remediation. Then you feed the CVSS calculator: low complexity, no privileges needed, high confidentiality impact — 9.1.',
        'You reread it as the client will: one paragraph, reproducible, actionable. That paragraph — not the shell you caught last night — is the work product the client actually paid for.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'The client pays for the report; the hack is just the research for it.',
        'Structure: executive summary → findings (what, where, proof, impact) → remediation → evidence.',
        'Executive summary for the boss, no jargon. Findings for engineers, no hand-waving.',
        'CVSS: 0-10 from exploitability plus impact. 9.8 means panic, 3.1 means a ticket.',
        'Every claim needs evidence — screenshot the request, the response, the timestamp.',
        'Clear writing is the actual job skill. The client never sees your shell, only your words.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'Who is the executive summary written for?',
          options: ['The database', 'The boss — no jargon', 'The firewall'],
          answer: 1,
          why: 'It is the one page management actually reads. Plain language, business impact.',
        },
        {
          q: 'A CVSS of 3.1 usually means…',
          options: ['Panic — patch tonight', 'Ignore it forever', 'A ticket — fix it in the next sprint'],
          answer: 2,
          why: 'Low scores are real but minor: planned work, not emergencies.',
        },
        {
          q: 'What turns a finding from an opinion into a fact?',
          options: ['Your confidence in it', 'Reproducible evidence — request, response, screenshot', 'A longer title'],
          answer: 0,
          why: 'If the client cannot reproduce it from your evidence, it is not proven.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Write for two readers at once: the boss reads page one, the engineer reads the findings.',
        'Every finding answers four questions: what, where, how proved, why it matters.',
        'The best pentester in the room is usually the clearest writer in the room.',
      ],
    },
  ],
};
