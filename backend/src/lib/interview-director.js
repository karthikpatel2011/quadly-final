// Interview director — conducts the conversation when no AI provider is
// configured, and structures the LLM prompt when one is. The interview runs
// as a named process the candidate can see: Starting interview → Selection →
// Technical round → HR round → candidate questions → closing. The technical
// round asks CLEAR questions — fundamentals by level, then hands-on resume
// questions — never system design. Company questions quote only what the
// uploaded documents actually say. Thin answers earn one follow-up.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const DATA_DIR = fileURLToPath(new URL('../../data/', import.meta.url));

export const PERSONAS = {
  friendly: { name: 'Priya', role: 'Friendly HR Recruiter', tone: 'warm, encouraging, plain English' },
  manager: { name: 'Alex', role: 'Professional Hiring Manager', tone: 'structured, outcome-focused' },
  strict: { name: 'Rao', role: 'Strict Technical Interviewer', tone: 'precise, probes depth, no small talk' },
  senior: { name: 'Meera', role: 'Senior Software Engineer', tone: 'practical, hands-on first' },
  analytical: { name: 'Vikram', role: 'Analytical Interviewer', tone: 'asks why twice, quantifies everything' },
};

export const SKILLS = ['React', 'Node.js', 'Express', 'MongoDB', 'MySQL', 'PostgreSQL', 'Python', 'Django', 'Flask',
  'Java', 'Spring', 'C++', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind', 'AWS', 'Docker', 'Kubernetes',
  'Git', 'REST', 'GraphQL', 'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'SQL', 'Redis',
  'Kafka', 'Figma', 'Linux', 'Jest', 'Firebase', 'Supabase', 'Networking', 'Testing', 'Cybersecurity', 'Excel'];

export const FILLERS = /\b(um+|uh+|erm|basically|actually|literally|you know|i mean|sort of|kind of)\b/gi;

// The interview process, in order. Quota = interviewer questions per stage;
// the technical and HR stages run only when the candidate selected them.
export const FLOW = [
  { id: 'greeting', label: 'Starting interview', quota: 1, always: true },
  { id: 'intro-check', label: 'Starting interview', quota: 1, always: true },
  { id: 'selection', label: 'Selection', quota: 3, always: true },
  { id: 'technical', label: 'Technical round', quota: 4, types: ['Technical'] },
  { id: 'hr', label: 'HR round', quota: 3, types: ['HR'] },
  { id: 'candidate', label: 'Your questions', quota: 1, always: true },
  { id: 'closing', label: 'Closing', quota: 1, always: true },
];

export function flowFor(session) {
  const types = session.interviewTypes || [];
  return FLOW.filter((s) => !s.types || s.types.some((t) => types.includes(t)));
}

// ---------- question banks ----------

const SELECTION_BANK = (company) => {
  const co = company || 'this company';
  return [
    'Let’s begin. Introduce yourself — your background, what you have built, and what you are aiming for.',
    `Why do you want to join ${co}, specifically — not just any company?`,
    'Why should we select you over another candidate with the same degree?',
  ];
};

// The technical round, clear and level-aware: fundamentals first, then
// hands-on resume questions. Never system design.
const TECHNICAL_BY_LEVEL = {
  fresher: [
    'Explain OOP in your own words — then point to one real place you used it.',
    'What is the difference between an array and a linked list? When would you pick each?',
    'What does a SQL JOIN do? Give an example where you needed one.',
    'Pick any function you wrote recently. How would you test it — what cases?',
  ],
  intern: [
    'Explain OOP in your own words — then point to one real place you used it.',
    'What is the difference between an array and a linked list? When would you pick each?',
    'What does a SQL JOIN do? Give an example where you needed one.',
    'Your app breaks only sometimes. How do you start finding out why?',
  ],
  junior: [
    'What is a database index, and when does it hurt you?',
    'Walk me through what happens between typing a URL and seeing the page.',
    'How do you design the API for one feature before writing any code?',
    'Your endpoint is slow in production. What do you check first, second, third?',
  ],
  'mid-level': [
    'How do transactions keep data correct? Tell me about isolation levels like I am new.',
    'What would you cache first in a read-heavy app, and what would you never cache?',
    'How do you decide between fixing a bug and shipping a feature tonight?',
    'A service you own fails at midnight every day. Walk me through your debugging.',
  ],
  senior: [
    'How do you make a team’s code review actually improve quality — not just gate merges?',
    'When is denormalizing the database the right call? Give a real example.',
    'How do you take a legacy feature apart without breaking it in production?',
    'What is the last technical decision you reversed? What did it cost?',
  ],
};

const DEBUG_BANK = [
  'Tell me about the last bug that took you hours. How did you find it in the end?',
  'How do you debug something that only breaks in production?',
  'Something you wrote works on your machine and fails on a friend’s. What do you check?',
];

const RESUME_BANK = (skill) => ([
  `Your resume mentions ${skill}. What did you build with it, exactly?`,
  `In your ${skill} work — what broke, and how did you fix it?`,
  `Teach me one genuinely hard thing about ${skill} in under two minutes.`,
]);

const HR_BANK = [
  'What is your biggest strength — with one real example of it in action?',
  'Tell me about a time you failed. What did you do next?',
  'Tell me about a disagreement in a team — and how it ended.',
  'Where do you want to be in three years, and what are you doing about it this year?',
  'What are your salary expectations, and how did you arrive at that number?',
];

export function extractSkills(text) {
  const t = String(text || '');
  const found = SKILLS.filter((s) => t.toLowerCase().includes(s.toLowerCase()));
  return { skills: found.slice(0, 8), foundMentions: found.length };
}

export function extractCompanyLines(docs) {
  // Honest company context: only literal sentences from the uploaded text.
  const lines = [];
  for (const d of docs || []) {
    for (const raw of String(d.text || '').split(/\n+/)) {
      const line = raw.trim();
      if (line.length > 24 && line.length < 220 && /[a-z]/i.test(line)) lines.push(line);
    }
  }
  return lines.slice(0, 12);
}

export function greetingTurn(session) {
  const p = PERSONAS[session.persona] ?? PERSONAS.manager;
  const lang = session.language || 'en';
  const hello = {
    en: `Hello, and welcome. I'm ${p.name}, ${p.role.toLowerCase()} — I'll be running your interview today for the ${session.role} position${session.company ? ` at ${session.company}` : ''}. We'll go through a selection round, then${(session.interviewTypes || []).includes('Technical') ? ' the technical round' : ''}${(session.interviewTypes || []).includes('HR') ? `${(session.interviewTypes || []).includes('Technical') ? ', then' : ''} the HR round` : ''}. Can you hear me clearly? Reply yes and we'll begin.`,
    'hi-en': `Hello, welcome. Main ${p.name} hoon — aaj ka ${session.role} interview main conduct karungi. Pehle selection round, phir technical aur HR rounds. Aapko meri awaaz clearly sunai de rahi hai? Reply kijiye aur hum shuru karte hain.`,
    hi: `नमस्ते और स्वागत है। मैं ${p.name} हूँ, और आज मैं आपका ${session.role} इंटरव्यू लूँगी — पहले सिलेक्शन राउंड, फिर टेक्निकल और एचआर राउंड। क्या आप मुझे साफ़ सुन पा रहे हैं? हाँ कहिए, फिर शुरू करते हैं।`,
    te: 'నమస్కారం, స్వాగతం. నేను ఈ రోజు మీ ఇంటర్వ్యూ నిర్వహిస్తాను — ముందు సెలెక్షన్ రౌండ్, తర్వాత టెక్నికల్, HR రౌండ్లు. నన్ను స్పష్టంగా వినగలిగారా? అవును అని చెప్పండి, మనం ప్రారంభిద్దాం.',
  }[lang] ?? 'Hello, and welcome. Can you hear me clearly? Reply yes and we will begin.';
  return {
    role: 'interviewer',
    text: hello,
    stage: 'greeting',
    at: new Date().toISOString(),
  };
}

// The next interviewer turn in the process. Deterministic, quota-driven:
// each stage asks its questions, then the flow moves on.
export function directorTurn(session) {
  const transcript = session.transcript || [];
  const flow = flowFor(session);
  // Follow-ups probe the same answer — they never consume a stage's
  // question quota, so every round gets its full set of real questions.
  const stageCount = (id) => transcript.filter((t) => t.role === 'interviewer' && t.stage === id && t.kind !== 'follow-up').length;
  const stage = flow.find((st) => stageCount(st.id) < st.quota);
  const lastCandidate = [...transcript].reverse().find((t) => t.role === 'candidate');

  if (!stage || !lastCandidate) {
    return {
      role: 'interviewer',
      text: 'That concludes the interview. Thank you for your time — your performance report is being prepared now.',
      stage: 'closing',
      at: new Date().toISOString(),
      done: true,
    };
  }

  const now = () => new Date().toISOString();
  const asked = new Set(session.askedIds || []);

  // Stage: language confirmation right after the greeting.
  if (stage.id === 'intro-check') {
    const lang = session.language || 'en';
    const ask = {
      en: 'Great. Are you comfortable continuing in English, or would you prefer Hindi or Telugu? Just say the word — we can switch anytime.',
      'hi-en': 'Great. English mein continue karein, ya Hindi/Telugu? Jaise chahein switch kar sakte hain.',
      hi: 'ठीक है। क्या हम अंग्रेज़ी में चलें, या हिंदी/तेलुगु में? आप कभी भी भाषा बदल सकते हैं।',
      te: 'బాగుంది. English-లో కొనసాగిద్దామా, లేదా హిందీ/తెలుగు? మీకు ఇష్టమైనది చెప్పండి.',
    }[lang] ?? 'Great. English, Hindi or Telugu — your choice, switchable anytime.';
    return { role: 'interviewer', text: ask, stage: 'intro-check', at: now() };
  }

  // Thin answers earn ONE follow-up inside the current stage.
  const words = (lastCandidate.text || '').trim().split(/\s+/).filter(Boolean).length;
  const followUps = transcript.filter((t) => t.kind === 'follow-up').length;
  if (words < 14 && followUps < 2 && transcript.length > 2 && stage.id !== 'candidate') {
    return {
      role: 'interviewer',
      text: 'Could you expand on that with a specific example — what exactly did you do?',
      stage: stage.id,
      kind: 'follow-up',
      at: now(),
    };
  }

  const pick = (bank, idPrefix = '') => {
    const fresh = bank.filter((q) => !asked.has(idPrefix + q));
    if (fresh.length) {
      asked.add(idPrefix + fresh[0]);
      return fresh[0];
    }
    return bank[bank.length - 1];
  };

  if (stage.id === 'selection') {
    const q = pick(SELECTION_BANK(session.company), 'sel-');
    return { role: 'interviewer', text: q, stage: 'selection', at: now(), meta: { askedIds: [...asked] } };
  }

  if (stage.id === 'technical') {
    // Order: one resume-skill question per unasked skill, then level
    // fundamentals, then a debugging question.
    const skills = session.context?.skills || [];
    const skill = skills.find((x) => !asked.has(`sk-${x}`));
    if (skill && stageCount('technical') < 2) {
      asked.add(`sk-${skill}`);
      const bank = RESUME_BANK(skill);
      const q = bank[stageCount('technical') % bank.length];
      return { role: 'interviewer', text: q, stage: 'technical', at: now(), meta: { askedIds: [...asked] } };
    }
    const levelKey = String(session.level || 'fresher').toLowerCase();
    const levelBank = TECHNICAL_BY_LEVEL[levelKey] ?? TECHNICAL_BY_LEVEL.fresher;
    if (stageCount('technical') < stage.quota - 1) {
      const q = pick(levelBank, 'lvl-');
      return { role: 'interviewer', text: q, stage: 'technical', at: now(), meta: { askedIds: [...asked] } };
    }
    const q = pick(DEBUG_BANK, 'dbg-');
    return { role: 'interviewer', text: q, stage: 'technical', at: now(), meta: { askedIds: [...asked] } };
  }

  if (stage.id === 'hr') {
    const q = pick(HR_BANK, 'hr-');
    return { role: 'interviewer', text: q, stage: 'hr', at: now(), meta: { askedIds: [...asked] } };
  }

  if (stage.id === 'candidate') {
    return { role: 'interviewer', text: 'Do you have any questions for me about the role, the team, or the process? Ask anything.', stage: 'candidate', at: now() };
  }

  return { role: 'interviewer', text: 'Thank you for your time — that concludes today’s interview. Your report is being prepared.', stage: 'closing', at: now(), done: true };
}

// ---------- AI mode ----------

export function llmInterviewerPrompt(session, candidateText) {
  const p = PERSONAS[session.persona] ?? PERSONAS.manager;
  const flow = flowFor(session).map((s) => s.label);
  const companyLines = (session.context?.companyLines || []).slice(0, 6);
  const transcript = (session.transcript || []);
  const stageCounts = {};
  for (const t of transcript) if (t.role === 'interviewer') stageCounts[t.stage] = (stageCounts[t.stage] || 0) + 1;
  const current = flowFor(session).find((st) => (stageCounts[st.id] || 0) < st.quota);
  const label = current ? current.label : 'Closing';
  const nextLabel = current
    ? (flowFor(session).find((st) => (stageCounts[st.id] || 0) < st.quota && st.id !== current.id)?.label ?? 'Closing')
    : 'Closing';
  return 'You are ' + p.name + ', a ' + p.role + ' conducting a REAL spoken mock interview. '
    + 'Persona tone: ' + p.tone + '. Role: ' + session.role + (session.company ? ' at ' + session.company : '') + '. '
    + 'Level: ' + (session.level || 'fresher') + '. Rounds selected: ' + (session.interviewTypes || []).join(', ') + '. '
    + 'The interview runs as a visible process: ' + flow.join(' → ') + '. '
    + 'You are currently in the "' + label + '" stage; when it is clearly covered, move to "' + nextLabel + '". '
    + 'In the Technical round ask CLEAR hands-on questions: fundamentals, debugging, and the candidate’s actual projects. Never ask system-design questions. '
    + 'In the HR round ask real behavioral questions and expect STAR answers. '
    + 'Conversation language: ' + (session.language || 'en') + ' — mirror the candidate mixing languages if they do. '
    + 'Candidate resume context (only facts from this may be referenced): '
    + JSON.stringify((session.context?.skills || []).slice(0, 8)) + ' '
    + (session.context?.resumeText || '').slice(0, 2500) + ' '
    + (companyLines.length ? 'Uploaded company documents say (never invent beyond this): ' + JSON.stringify(companyLines) : 'No company documents were uploaded; do not invent company facts. ')
    + 'Transcript so far: ' + JSON.stringify(transcript.slice(-10).map((t) => ({ r: t.role, t: t.text }))) + ' '
    + 'The candidate just said: "' + String(candidateText || '').slice(0, 1200) + '". '
    + 'Respond as the interviewer: acknowledge in one short line, then ask EXACTLY ONE question. '
    + 'Adapt difficulty to their level: dig deeper when strong, simplify when stuck, never humiliate, never reveal ideal answers. '
    + 'Maximum 60 words. Plain speech (it will be spoken aloud). If all stages are covered, close the interview warmly.';
}

export function llmReportPrompt(session) {
  return 'You are an interview coach. Evaluate this mock interview transcript honestly. '
    + 'The interview ran in stages: Starting interview → Selection → Technical round → HR round → candidate questions. '
    + 'Return ONLY minified JSON: {"overall": 0-100, "verdict": string, "skills": [{"name": string, "score": 0-100}], '
    + '"answers": [{"question": string, "answer": string(≤240 chars), "score": 0-100, "good": string, "missing": string, "improve": string}], '
    + '"strengths": [string], "gaps": [string], "nextSteps": [string]}. '
    + 'Scores are transparent coaching estimates, not hiring predictions. '
    + 'Role: ' + session.role + '. Level: ' + session.level + '. Language: ' + session.language + '. '
    + 'Transcript: ' + JSON.stringify((session.transcript || []).map((t) => ({ r: t.role, t: t.text }))).slice(0, 6000);
}

export async function readQuestions() {
  try {
    const parsed = JSON.parse(await readFile(DATA_DIR + 'interview-questions.json', 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
