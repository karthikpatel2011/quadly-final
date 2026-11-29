/* Lesson: Certification prep (Security+) — cloud security track, lesson 6.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Certification prep (Security+)',
  sections: [
    {
      kind: 'story',
      heading: 'The HR door-opener',
      body: [
        'Security+ is a vendor-neutral certification from CompTIA. Vendor-neutral means it is not tied to one company\'s product — it proves you know security fundamentals end to end: threats, crypto, networks, IAM, and response.',
        'Why should an Indian B.Tech student care? Because HR filters are real. Job portals and recruiters scan CVs for keywords, and Security+ is one of the few security keywords recognised in India and abroad alike — it even appears in US government job requirements. It will not get you the job alone, but it gets your CV past the first sieve.',
        'You are closer than you think: the security core you finished — CIA, authentication, crypto, phishing — is most of the first half of this exam.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['CompTIA Security+', 'The entry-level, vendor-neutral security certification — the common first HR filter.'],
        ['Exam voucher', 'The paid ticket that books your exam seat — bought separately from any course.'],
        ['PBQ', 'Performance-based question — an exam task where you solve a hands-on scenario, not pick a letter.'],
        ['Domain', 'One syllabus area, each with a weight — the domains together make the whole exam.'],
        ['CEH', 'Certified Ethical Hacker — an offensive-focused certification with strong recognition in Indian hiring.'],
        ['TryHackMe badge', 'A completion marker for a hands-on learning path — cheap proof you actually practised.'],
      ],
    },
    {
      kind: 'story',
      heading: 'The exam shape, no rumours',
      body: [
        'Expect roughly 90 minutes and up to about 90 questions: mostly multiple choice, plus a small number of performance-based questions — hands-on puzzles like dragging firewall rules into order or matching attacks to defences. Scoring runs on a 100-900 scale and you need 750.',
        'Two practical notes. PBQs take longer than multiple choice, so a common plan is: do them first, flag the slow ones, come back later. And the syllabus — the exam objectives — is published free by CompTIA. Every serious study plan starts from that PDF, not from a coaching class.',
      ],
    },
    {
      kind: 'terms',
      heading: 'The domains, one line each',
      items: [
        ['General Security Concepts', 'The vocabulary: CIA, zero trust, change management, security culture.'],
        ['Threats, Vulnerabilities, and Mitigations', 'The attacks — phishing, malware, injection — and the defence against each.'],
        ['Security Architecture', 'How secure systems are built: cloud models, networks, embedded devices.'],
        ['Security Operations', 'The daily job: monitoring, incidents, forensics, identity, and automation.'],
        ['Security Program Management', 'Governance: policies, risk, compliance, and third-party oversight.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'A 6-week pattern that works',
      steps: [
        'Weeks 1 to 5: one domain per week. Watch a free video course on that domain and take notes by hand.',
        'Each day of that week: 15-20 practice questions on the same domain, and read why every wrong answer was wrong.',
        'Each weekend: one hands-on lab — a TryHackMe room or a home VM — so theory sticks to something you did.',
        'Week 6, first half: two full timed practice exams, treated like the real thing. No pauses, no notes.',
        'Week 6, second half: review every wrong answer back to its domain notes; patch the two weakest domains.',
        'Book the exam while momentum is high — a real date turns "preparing" into "prepared".',
        'Skip nothing and do not stretch it to 12 weeks: the syllabus is passable in six focused weeks.',
      ],
    },
    {
      kind: 'analogy',
      text: 'A certificate works like a train ticket: it proves you may board, but the interview is the journey. TryHackMe badges are gym attendance records — proof of practice. You want a ticket in one hand and attendance in the other, because HR checks the first and the panel checks the second.',
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Security+ is the vendor-neutral fundamentals cert — the common first HR filter in India and abroad.',
        'Free and cheap first: Professor Messer\'s full video course is free on YouTube.',
        'TryHackMe paths cover the hands-on half that videos lack.',
        'One well-reviewed practice-exam bank is enough — you do not need five.',
        'The free exam objectives PDF is the exact list of what can be asked.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Security+ vs CEH vs TryHackMe badges',
      rows: [
        ['Security+', 'CEH', 'TryHackMe badges'],
        ['Fundamentals, vendor-neutral, widely filtered for', 'Offensive hacking, strong India HR pull', 'Hands-on labs, cheap and fast'],
        ['Voucher roughly ₹35,000 in India', 'Often ₹50,000+ with training', 'Free tier; paid labs cost pocket money'],
        ['About 90 minutes, MCQ plus a few PBQs', 'Proctored exam, usually with paid training', 'No exam — badges per completed path'],
        ['Best first HR door-opener', 'Adds weight after fundamentals', 'Best first proof of hands-on skill'],
      ],
    },
    {
      kind: 'example',
      heading: 'Total realistic spend',
      body: [
        'A sensible Indian budget looks like this: free videos (₹0), free TryHackMe tier plus maybe one paid month (₹400-ish), one practice-exam set on sale (₹500-1,000), and the exam voucher (about ₹35,000). That is a real, complete prep stack for less than one semester\'s coaching fees.',
        'Compare that with the ₹2-3 lakh "cyber security course" advertisements you see everywhere. The syllabus is public, the best videos are free, and the exam is the same exam either way.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'At a family dinner someone says: "Mera beta wants cyber security — which course? The one with the certificate in three months?" You now have the real answer.',
        'Start with free videos and hands-on rooms. Take Security+ as the first recognised certificate. Add CEH later only if the offensive side interests them. And before any certificate, finish the fundamentals — because certificates open the HR door, but skills pass the interview.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A performance-based question (PBQ) asks you to…',
          options: ['Solve a hands-on scenario on screen', 'Write an essay', 'Recall an exact date'],
          answer: 0,
          why: 'PBQs are interactive tasks — dragging rules, matching attacks — not letter-picking.',
        },
        {
          q: 'The cheapest sensible prep stack is…',
          options: ['A ₹2 lakh bootcamp', 'Free videos plus one practice-exam bank', 'Re-reading the objectives once'],
          answer: 1,
          why: 'Messer plus TryHackMe plus one question bank covers preparation completely for almost nothing.',
        },
        {
          q: 'Security+ helps most at the stage of…',
          options: ['The final salary negotiation', 'Replacing all interviews', 'The HR keyword filter'],
          answer: 2,
          why: 'It gets your CV read. Skills, projects, and interviews do the rest.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Security+ = vendor-neutral fundamentals; the common first HR filter.',
        'Exam: about 90 minutes, MCQs plus a few PBQs; the free objectives PDF is the syllabus.',
        'Six weeks: one domain per week, daily questions, a lab each weekend, practice tests in week 6.',
        'Messer and TryHackMe first; one paid question bank is enough.',
        'Certificates open the HR door; hands-on skills pass the interview.',
      ],
    },
  ],
};
