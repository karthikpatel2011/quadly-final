// THE PATH — 42 steps, six stages. A list, not a calendar: finish one, the
// next unlocks. No days, no deadlines. Experienced students test out of what
// they already know; a failed test gives a short review, then a retry; the
// Practice benches (Incident of the Week, SOC Shift, Command Trainer) sit
// outside the path and the path recommends them at the right moments.

export const STAGES = [
  { id: 's0', name: 'Setup', blurb: 'Get the account real and find your level.' },
  { id: 's1', name: 'Foundations', blurb: 'How everything talks — everyone does these.' },
  { id: 's2', name: 'Security core', blurb: 'The shared core of the job.' },
  { id: 's3', name: 'Specialization', blurb: 'Your lane, deep.' },
  { id: 's4', name: 'Proof', blurb: 'One capstone, one public record.' },
  { id: 's5', name: 'Job mode', blurb: 'Turn the skill into the offer.' },
];

export const TRACKS = {
  soc: { name: 'Defender (SOC)', line: 'You defend — logs, alerts, incidents, response.' },
  pentest: { name: 'Attacker (Pentest)', line: 'You break things on purpose — web, recon, exploits.' },
  cloud: { name: 'Cloud Security', line: 'You secure the cloud everything runs on.' },
};

// The banks for the test steps. Grading is server-side; GET strips answers.
const SECURITY_CORE_BANK = [
  { q: 'The CIA triad stands for…', options: ['Confidentiality, Integrity, Availability', 'Control, Identity, Access', 'Cryptography, Internet, Auth'], answer: 0, why: 'Every security decision balances Confidentiality, Integrity and Availability — name which one broke and you\'ve half-solved the incident.' },
  { q: 'Which is the strongest password practice?', options: ['A unique long passphrase per site', 'The same strong password everywhere', 'Your name and birth year'], answer: 0, why: 'Unique per site beats strong-and-reused — one leak must never open two doors.' },
  { q: 'Hashing differs from encryption because hashing…', options: ['Cannot be reversed', 'Uses a key', 'Is only for photos'], answer: 0, why: 'Hashing is one-way (verify), encryption is two-way (hide and reveal).' },
  { q: 'The clearest tell of a phishing mail…', options: ['Urgency plus a lookalike domain', 'A long sentence', 'An attached calendar invite'], answer: 0, why: 'Urgency plus a lookalike domain — pressure you to act before you check.' },
  { q: 'Nmap is used to…', options: ['Discover hosts and open ports', 'Encrypt traffic', 'Write reports'], answer: 0, why: 'Nmap maps hosts and open ports — the scanner every defender and attacker starts with.' },
];

const CLOUD_BANK = [
  { q: 'In the shared responsibility model, the customer always owns…', options: ['Their data and access config', 'The physical datacenter', 'The hypervisor'], answer: 0, why: 'The cloud provider secures the building; you secure what you put in it — data and config.' },
  { q: 'IAM least privilege means…', options: ['Only the access a role needs', 'Admin for everyone', 'No access at all'], answer: 0, why: 'Every identity gets the minimum access it needs — nothing more, not even for admins.' },
  { q: 'A public S3-style bucket with customer data is…', options: ['A misconfiguration', 'Best practice', 'A network attack'], answer: 0, why: 'Misconfiguration — the top cause of cloud breaches, not exotic hacks.' },
  { q: 'Cloud audit logs should go to…', options: ['A separate, tamper-resistant store', 'The same admin’s laptop', 'Nowhere — they cost money'], answer: 0, why: 'If an attacker controls the box, they control its logs — ship them somewhere they can\'t touch.' },
];

export const PATH = [
  // ---- Stage 0: Setup ----
  { id: 'profile', n: 1, stage: 's0', kind: 'setup', title: 'Complete your profile', detail: 'Onboarding already built it — this unlocks the moment you finished setup.', auto: 'onboarded' },
  { id: 'spot-phish', n: 2, stage: 's0', kind: 'lab', title: 'Quick win: spot the phishing email', detail: 'Two mails, one phish. Find it — this is what the job feels like.' },
  { id: 'connect-thm', n: 3, stage: 's0', kind: 'setup', title: 'Connect TryHackMe', detail: 'Link your TryHackMe username — your room progress shows on your passport.' },
  { id: 'skill-check', n: 4, stage: 's0', kind: 'test', title: 'Skill check', detail: 'Finds your level — and skips the foundation steps you already know.', testOut: { networking: ['how-internet', 'ip-ports', 'dns-dhcp', 'tcp-udp'], linux: ['linux-basics', 'linux-permissions'], scripting: ['command-trainer'] } },
  { id: 'choose-path', n: 5, stage: 's0', kind: 'choice', title: 'Choose your path', detail: 'Defender (SOC), Attacker (Pentest), or Cloud Security — Stage 3 bends around this. You can change it later.' },

  // ---- Stage 1: Foundations ----
  { id: 'how-internet', n: 6, stage: 's1', kind: 'lesson', title: 'How the internet works' },
  { id: 'ip-ports', n: 7, stage: 's1', kind: 'lesson', title: 'IP addresses and ports' },
  { id: 'dns-dhcp', n: 8, stage: 's1', kind: 'lesson', title: 'DNS and DHCP' },
  { id: 'tcp-udp', n: 9, stage: 's1', kind: 'lesson', title: 'TCP, UDP, and common protocols' },
  { id: 'wireshark-lab', n: 10, stage: 's1', kind: 'lab', title: 'Wireshark lab' },
  { id: 'networking-test', n: 11, stage: 's1', kind: 'test', title: 'Networking test' },
  { id: 'linux-basics', n: 12, stage: 's1', kind: 'lesson', title: 'Linux basics' },
  { id: 'linux-permissions', n: 13, stage: 's1', kind: 'lesson', title: 'Linux permissions and users' },
  { id: 'windows-basics', n: 14, stage: 's1', kind: 'lesson', title: 'Windows basics' },
  { id: 'command-trainer', n: 15, stage: 's1', kind: 'drill', title: 'Command Trainer drills', recommends: [{ label: 'Command Trainer', to: '/app/practice/command-writer' }] },
  { id: 'foundations-test', n: 16, stage: 's1', kind: 'test', title: 'Foundations test' },

  // ---- Stage 2: Security core ----
  { id: 'cia-attacks', n: 17, stage: 's2', kind: 'lesson', title: 'CIA triad and common attacks' },
  { id: 'passwords-auth', n: 18, stage: 's2', kind: 'lesson', title: 'Passwords and authentication' },
  { id: 'crypto-basics', n: 19, stage: 's2', kind: 'lesson', title: 'Cryptography basics' },
  { id: 'phishing-social', n: 20, stage: 's2', kind: 'lesson', title: 'Phishing and social engineering' },
  { id: 'nmap-scanning', n: 21, stage: 's2', kind: 'lesson', title: 'Nmap and scanning', recommends: [{ label: 'Command Trainer', to: '/app/practice/command-writer' }] },
  { id: 'burp-basics', n: 22, stage: 's2', kind: 'lesson', title: 'Burp Suite basics' },
  { id: 'project-pcap', n: 23, stage: 's2', kind: 'project', title: 'First mini project: investigate a packet capture' },
  { id: 'security-core-test', n: 24, stage: 's2', kind: 'test', title: 'Security core test' },

  // ---- Stage 3: Specialization (the lane follows the chosen path) ----
  ...[
    ['how-websites-work', 'How websites work'],
    ['sqli-xss-auth', 'SQL injection, XSS, broken auth'],
    ['recon-enumeration', 'Recon and enumeration'],
    ['exploitation-basics', 'Exploitation basics'],
    ['priv-esc', 'Privilege escalation'],
    ['proj-pentest-report', 'Project 1: Web app pentest report', 'project'],
    ['proj-practice-network', 'Project 2: Attack on a practice network', 'project'],
    ['report-cvss', 'Report writing and CVSS'],
  ].map(([id, title, kind], i) => ({ id, n: 25 + i, stage: 's3', lane: 'pentest', kind: kind || 'lesson', title })),

  ...[
    ['logs-analysis', 'Logs and log analysis'],
    ['siem-basics', 'SIEM basics'],
    ['detection-mitre', 'Threat detection and MITRE ATT&CK'],
    ['first-soc-shift', 'First SOC Shift', 'shift', [{ label: 'SOC Shift', to: '/app/practice/soc-shift' }]],
    ['incident-response', 'Incident response steps'],
    ['proj-home-soc', 'Project 1: Home SOC lab', 'project'],
    ['proj-phishing-playbook', 'Project 2: Phishing response playbook', 'project'],
    ['proj-ir-case', 'Project 3: Incident response case', 'project'],
  ].map(([id, title, kind, recommends], i) => ({ id, n: 25 + i, stage: 's3', lane: 'soc', kind: kind || 'lesson', title, recommends })),

  ...[
    ['cloud-basics', 'Cloud basics (AWS/Azure)'],
    ['iam-access', 'IAM and access control'],
    ['misconfigs', 'Misconfigurations'],
    ['cloud-logging', 'Logging and monitoring'],
    ['proj-cloud-audit', 'Project 1: Cloud security audit', 'project'],
    ['proj-secure-setup', 'Project 2: Secure a practice cloud setup', 'project'],
    ['automation-scripts', 'Automation scripts', 'lab'],
    ['cloud-test', 'Cloud security test', 'test'],
  ].map(([id, title, kind], i) => ({ id, n: 25 + i, stage: 's3', lane: 'cloud', kind: kind || 'lesson', title })),

  // ---- Stage 4: Proof ----
  { id: 'capstone', n: 33, stage: 's4', kind: 'project', title: 'Capstone project (attack, detect, respond, report)' },
  { id: 'career-passport', n: 34, stage: 's4', kind: 'project', title: 'Build your career passport and portfolio' },
  { id: 'github-case-studies', n: 35, stage: 's4', kind: 'project', title: 'Clean up GitHub and write project case studies' },

  // ---- Stage 5: Job mode ----
  { id: 'resume-linkedin', n: 36, stage: 's5', kind: 'milestone', title: 'Resume and LinkedIn review' },
  { id: 'cert-prep', n: 37, stage: 's5', kind: 'lesson', title: 'Certification prep (Security+)' },
  { id: 'interview-trainer', n: 38, stage: 's5', kind: 'drill', title: 'Interview Trainer and mock interviews' },
  { id: 'skill-gap', n: 39, stage: 's5', kind: 'lesson', title: 'Skill gap check against real job posts' },
  { id: 'start-applying', n: 40, stage: 's5', kind: 'milestone', title: 'Start applying (application tracker)' },
  { id: 'job-sprint', n: 41, stage: 's5', kind: 'milestone', title: 'Weekly job sprint, referrals, interview debriefs' },
  { id: 'placed', n: 42, stage: 's5', kind: 'milestone', title: 'Placed', detail: 'The last step of the path — the offer in hand.' },
];

const BY_ID = new Map(PATH.map((s) => [s.id, s]));

// Time estimates per kind — the honest "what's inside and how long" line.
const KIND_MINUTES = { setup: 3, lesson: 10, lab: 20, drill: 10, test: 5, project: 45, shift: 30, choice: 2, milestone: 30 };

// Steps that can be tested out of individually, and the diagnostic area
// whose bank grades them.
export const TESTOUT_AREAS = {
  'how-internet': 'networking',
  'ip-ports': 'networking',
  'dns-dhcp': 'networking',
  'tcp-udp': 'networking',
  'linux-basics': 'linux',
  'linux-permissions': 'linux',
  'command-trainer': 'scripting',
};

export function stepMinutes(step) {
  return step.minutes || KIND_MINUTES[step.kind] || 10;
}

export const BANKS = {
  'skill-check': null, // built from the onboarding diagnostic bank — see testBankFor
  'networking-test': null,
  'foundations-test': null,
  'security-core-test': SECURITY_CORE_BANK,
  'cloud-test': CLOUD_BANK,
};

// The pass line: roughly 70%, rounded — a 3-question test passes at 2.
export const passNeeded = (n) => Math.max(1, Math.round(n * 0.7));

// Test-out: a perfect area score in the skill check skips the foundation
// steps that area covers.
export function testOutIds(area) {
  const step = BY_ID.get('skill-check');
  return (step.testOut && step.testOut[area]) || [];
}

export function stepById(id) {
  return BY_ID.get(String(id || ''));
}

// The effective order for one student: stages 0-2, then their lane's
// stage-3 steps, then proof and job mode. Before the path is chosen the
// lane is simply absent — step 5 is the gate.
export function effectiveOrder(track) {
  return PATH.filter((s) => !s.lane || (track && s.lane === track));
}

// The onboarding already picked a track and the AI named a role — that IS
// the path choice. SOC is the standard cyber door; pentest and cloud map
// from the role; an AI/ML-track student only gets a lane if their role was
// a security one.
export function laneFromProfile(profile) {
  const role = `${profile?.roleInterest || ''} ${profile?.target?.role || ''}`;
  if (/penetrat|pentest|red team|appsec|offensive/i.test(role)) return 'pentest';
  if (/cloud/i.test(role)) return 'cloud';
  if (/soc|detection|incident|analyst|defen/i.test(role)) return 'soc';
  // 'Security + AI Automation' is an automation-first SOC — but only on the
  // cyber track; an AI/ML-track student picks their lane honestly.
  if (profile?.path === 'cyber' && /automation/i.test(role)) return 'soc';
  return profile?.path === 'cyber' ? 'soc' : null;
}

// Steps already satisfied by real state outside the path: the finished
// onboarding IS a completed profile.
function autoDone(account) {
  const out = new Set();
  if (account.onboarded) out.add('profile');
  const st = account.pathState || {};
  for (const id of st.done || []) out.add(id);
  // A strong onboarding gauge counts as the skill check passed.
  const gauge = account.profile?.gauge;
  if (gauge && gauge.of > 0 && gauge.score / gauge.of >= 0.8) out.add('skill-check');
  return out;
}

export function pathView(account) {
  const st = account.pathState || {};
  const fromOnboarding = !st.track && laneFromProfile(account.profile || {});
  const track = st.track || fromOnboarding || null;
  const done = autoDone(account);
  if (!st.track && track) done.add('choose-path'); // onboarding already answered step 5
  const order = effectiveOrder(track);

  // Test-out: foundation steps the skill check skipped are done (and flagged).
  const testOut = new Set(st.testOut || []);
  for (const id of testOut) done.add(id);

  // Current = the first step in order that isn't done. If the current step
  // is the choice gate, later lane steps stay hidden until it's resolved.
  let current = null;
  for (const s of order) {
    if (!done.has(s.id)) { current = s.id; break; }
  }

  const laneOpen = track ? true : current === 'choose-path';
  const steps = order.map((s) => {
    const isDone = done.has(s.id);
    const idx = order.indexOf(s);
    const currentIdx = order.findIndex((x) => x.id === current);
    return {
      id: s.id,
      n: s.n,
      stage: s.stage,
      kind: s.kind,
      title: s.title,
      detail: s.detail || null,
      recommends: s.recommends || null,
      minutes: stepMinutes(s),
      testable: s.kind === 'test',
      testOutable: Boolean(TESTOUT_AREAS[s.id]),
      done: isDone,
      fromOnboarding: s.id === 'choose-path' && Boolean(fromOnboarding),
      testOut: testOut.has(s.id),
      current: current === s.id,
      locked: !isDone && current !== s.id && idx > currentIdx,
    };
  });

  const laneName = track ? TRACKS[track]?.name : null;
  const total = steps.length;
  const doneCount = steps.filter((s) => s.done).length;
  const recap = Boolean(
    st.updatedAt
      && doneCount > 0
      && Date.now() - Date.parse(st.updatedAt) > 48 * 3_600_000,
  );

  return {
    track,
    trackFrom: st.track ? 'chosen' : (track ? 'onboarding' : null),
    laneName,
    stages: STAGES,
    steps,
    current: current ? steps.find((x) => x.id === current) : null,
    progress: { done: doneCount, total, pct: total ? Math.round((doneCount / total) * 100) : 0 },
    thm: st.thm || null,
    recap,
    lastDone: current ? order[order.findIndex((x) => x.id === current) - 1]?.title || null : PATH[PATH.length - 1].title,
    finished: !current,
  };
}

// Everything a step's page needs to interact: the kind, the time estimate,
// and (when it applies) the diagnostic area that grades its test-out.
export function stepPayload(account, stepId) {
  const step = stepById(stepId);
  if (!step) return null;
  return {
    id: step.id,
    kind: step.kind,
    title: step.title,
    detail: step.detail || null,
    recommends: step.recommends || null,
    minutes: stepMinutes(step),
    testOutArea: TESTOUT_AREAS[step.id] || null,
  };
}

// Server-side bank for a test step. The skill check draws one question from
// each foundation area of the onboarding diagnostic bank.
export function testBankFor(stepId, makeSkillCheckBank) {
  if (stepId === 'skill-check') return makeSkillCheckBank ? makeSkillCheckBank() : null;
  if (stepId === 'networking-test' || stepId === 'foundations-test') {
    return makeSkillCheckBank ? makeSkillCheckBank(stepId) : null;
  }
  if (stepId === 'security-core-test') return SECURITY_CORE_BANK;
  if (stepId === 'cloud-test') return CLOUD_BANK;
  return null;
}

export function markDone(account, stepId) {
  account.pathState = account.pathState || { done: [], tests: {} };
  const st = account.pathState;
  st.done = Array.isArray(st.done) ? st.done : [];
  if (!st.done.includes(stepId)) st.done.push(stepId);
  st.updatedAt = new Date().toISOString();

  // The same verified-work map the Home week chart, heatmap, and streak read
  // — a finished path step is finished work, so the bars go up. The
  // 'path:' namespace can never collide with a plan task id.
  const today = new Date().toISOString().slice(0, 10);
  account.dashboard = account.dashboard || { done: {}, chat: [] };
  const dash = account.dashboard;
  dash.done = dash.done || {};
  dash.done[today] = Array.isArray(dash.done[today]) ? dash.done[today] : [];
  const activityId = `path:${stepId}`;
  if (!dash.done[today].includes(activityId)) dash.done[today].push(activityId);
}
