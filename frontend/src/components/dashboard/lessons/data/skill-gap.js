/* Lesson: Skill gap check against real job posts — cloud security track, lesson 7.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Skill gap check against real job posts',
  sections: [
    {
      kind: 'story',
      heading: 'Stop guessing what to learn',
      body: [
        'Students learn in a strange order: whatever a YouTube video suggests next. Professionals do it backwards — they start from the job they want and learn what that job keeps asking for. This lesson teaches the second way.',
        'The exercise is simple and a little uncomfortable. Take ten real job posts for the role you want. List every requirement that repeats. Then mark yourself honestly: green if you could discuss it in an interview tomorrow, red if you could not.',
        'That honest red list is not a disappointment — it is the most useful document you will make this year. It is your study plan, written by the actual job market instead of a syllabus.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['Job description (JD)', 'The post a company writes — responsibilities plus requirements. Your source material.'],
        ['Requirement', 'One asked-for skill or qualification, e.g. "experience with Splunk or a similar SIEM".'],
        ['Tally', 'Your count of how many of the ten posts mention each requirement. Frequency means priority.'],
        ['ATS', 'Applicant Tracking System — software that filters CVs by keywords before a human reads them.'],
        ['Gap', 'A repeated requirement you marked red — each one becomes a path step or a project.'],
        ['Evidence', 'Proof a requirement is met — a project, a lab, a certificate, or a write-up you can show.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'Learning without a gap list is shopping without a list: the cart fills with whatever looks good, and dinner still has nothing in it. Ten job posts are your list — written by the market, not by mood.',
    },
    {
      kind: 'flow',
      heading: 'The exercise, step by step',
      steps: [
        'Pick the exact role title you want — not "cyber security", but "SOC Analyst L1" or "Cloud Support Engineer".',
        'Collect ten real posts: LinkedIn, Naukri, and the career pages of companies you would actually join.',
        'List every requirement that appears, and tally how many of the ten posts mention it.',
        'Group the tallied list into four buckets: fundamentals, one tool, one cloud, communication.',
        'Mark each line honest-green or honest-red — green only if you could defend it in an interview tomorrow.',
        'Turn every red into one concrete step: a lesson, a lab, a project, or a certificate — with a date.',
        'Repeat the whole exercise monthly. The gap list is a living document, not homework done once.',
      ],
    },
    {
      kind: 'example',
      heading: 'A read-through: one SOC analyst post',
      body: [
        'Read a typical L1 SOC Analyst post from a Pune company and tally across ten posts: a SIEM tool such as Splunk or QRadar (mentioned in 9 of 10), alert triage and incident response basics (10 of 10), networking fundamentals (10 of 10), Linux and log analysis (8 of 10), a cloud platform, usually AWS (7 of 10), written communication and shift flexibility (10 of 10), a certificate such as Security+ (6 of 10).',
        'Now mark honestly. Fundamentals: green — you finished the security core. Networking: green, from your internet and Nmap lessons. SIEM: red — never touched one. Cloud hands-on: red until the audit lab is done. Communication: green if you can write the misconfiguration finding in plain English.',
        'The study plan writes itself from two reds: a free SIEM fundamentals course plus a Splunk home lab, and the cloud logging practice-account exercise — each with a date.',
      ],
    },
    {
      kind: 'story',
      heading: 'The pattern you\'ll find',
      body: [
        'Almost every entry-level security post is the same four ingredients in different clothes: fundamentals (networking, operating systems, security core), one tool (a SIEM, a scanner, a firewall), one cloud (usually AWS, increasingly Azure), and communication — because every alert ends as a written ticket a human must read.',
        'This is why your track looks the way it does. Fundamentals: done. Tool: Nmap and the CLI are your first. Cloud: this whole track. Communication: the findings and reports you have been writing. You are not collecting random topics — you are covering the four buckets.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Ten posts minimum — fewer, and one odd post distorts the whole picture.',
        'Tally, do not vibe — a requirement in 9 of 10 posts beats one you merely find interesting.',
        'Green only if you could defend it in an interview tomorrow; honesty is the whole exercise.',
        'Every red gets one concrete step and a date — vague reds stay red forever.',
        'Repeat monthly — the gap list IS your study plan, and it shrinks if you work.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'You run the exercise tonight and find three reds: SIEM basics, cloud hands-on, and no visible project. You write one page. Weeks 1-2: the cloud logging free-account lab and its audit script. Week 3: a free SIEM course and a home lab. Week 4: publish a short write-up of the whole thing on GitHub or LinkedIn.',
        'Next month you rerun the tally and one line turns green. That loop — measure, patch, re-measure — is exactly how professionals close gaps for the rest of their careers.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'How many job posts before you trust a pattern?',
          options: ['One good post is enough', 'Ten or more', 'A hundred minimum'],
          answer: 1,
          why: 'Ten smooths out one company\'s odd requirements while staying doable in an evening.',
        },
        {
          q: 'A requirement marked red should become…',
          options: ['One concrete step with a date', 'A reason to change careers', 'Just a keyword on your CV'],
          answer: 0,
          why: 'Reds are not judgements — each one converts into a lesson, a lab, a project, or a certificate with a date.',
        },
        {
          q: 'Which is NOT one of the four buckets entry-level posts repeat?',
          options: ['Fundamentals', 'One tool and one cloud', 'Your college\'s placement record'],
          answer: 2,
          why: 'The repeating pattern is fundamentals, one tool, one cloud, and communication — nothing about your college.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Learn from the job market backwards: ten posts, tallied, honestly marked.',
        'Entry-level pattern: fundamentals + one tool + one cloud + communication.',
        'Hunt on LinkedIn, Naukri, and company career pages — real posts, not reels.',
        'Red means one step and a date. Repeat monthly.',
        'The gap list IS the study plan — written by the market, not by mood.',
      ],
    },
  ],
};
