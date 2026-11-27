// 90-day placement plan generator. Onboarding provides the profile; this
// generates the student's real plan, saved per student (backend/data/
// plans.json). The first 24 days are a DESIGNED RAMP: day one is very
// simple (one small win), each day is a little better, and the four things
// they must actually learn — confidence, communication, coding, and how to
// work with AI — are woven together from day one. Day 25+ continues the
// season arc (build → polish → resume → apply → reps). Plans start the day
// the student finishes onboarding — their Day 1 is today, with missions
// for today.

import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(import.meta.dirname, '../../data/');
const PLANS_FILE = path.join(DATA_DIR, 'plans.json');

const TOTAL_DAYS = 90;
const DESIGNED_DAYS = 24;

// The season arc for weeks 4+ (days 25+): build → polish → apply → reps.
const WEEK_THEMES = [
  { theme: 'DSA foundations', cats: ['learn', 'interview', 'interview'] },
  { theme: 'Aptitude + CS core', cats: ['learn', 'learn', 'interview'] },
  { theme: 'Web fundamentals', cats: ['learn', 'ship', 'interview'] },
  { theme: 'DBMS + OS depth', cats: ['learn', 'interview', 'interview'] },
  { theme: 'Build week — your first project', cats: ['ship', 'ship', 'learn'] },
  { theme: 'Project polish + README', cats: ['ship', 'ship', 'network'] },
  { theme: 'Resume + LinkedIn', cats: ['apply', 'apply', 'network'] },
  { theme: 'Apply sprint I', cats: ['apply', 'apply', 'network'] },
  { theme: 'Interview reps I', cats: ['interview', 'interview', 'learn'] },
  { theme: 'Apply sprint II', cats: ['apply', 'apply', 'ship'] },
  { theme: 'Interview reps II', cats: ['interview', 'interview', 'learn'] },
  { theme: 'Mock drives + review', cats: ['interview', 'network', 'learn'] },
  { theme: 'Final sprint + capstone', cats: ['ship', 'apply', 'interview'] },
];
const ARC_START_INDEX = 4; // 'Build week' — the arc that follows the ramp

const TASK_TEMPLATES = {
  learn: (p) => [
    { title: `Study one ${p.target?.role || 'SDE'} core topic and write summary notes`, detail: 'Notes beat re-watching. One page: what, why, where it fails.' },
    { title: 'Read one engineering blog post from a company you admire and note one takeaway', detail: 'Interviewers can tell who reads how the product is actually built.' },
    { title: "Revise yesterday's topic and solve 3 practice problems", detail: 'Repetition installs recall.' },
    { title: 'Learn one concept from the weekly theme and teach it back in writing', detail: 'If you cannot explain it simply, you have not learned it yet.' },
  ],
  interview: (p) => [
    { title: `Do 1 timed mock question for ${p.target?.role || 'SDE'} interviews`, detail: 'Timed reps are the only thing that installs answers. Write down the part that tripped you.' },
    { title: 'Solve 2 timed problems out loud, then check the editorial', detail: 'Talking through the solution is the interview skill. Grade yourself honestly.' },
    { title: 'Record yourself answering one behavioral question and rewatch it', detail: 'Structure: situation → action → result.' },
    { title: 'Sketch one system-design-lite question: components, bottleneck, what scales first', detail: 'Trade-offs on paper beat buzzwords.' },
  ],
  ship: (p) => [
    { title: `Ship one meaningful commit to ${p.github ? p.github + '`s GitHub' : 'your GitHub'} today`, detail: 'One pushed commit counts. The graph is the first thing a hiring manager checks.' },
    { title: `Build the smallest version a ${p.target?.role || 'SDE'} hiring manager could run in one command`, detail: 'Skip the tutorial clone. README with a screenshot and a run command.' },
    { title: 'Polish an old repo: README, screenshot, deploy link', detail: 'Recruiters skim. Make every pinned repo presentable in 30 seconds.' },
    { title: 'Refactor the ugliest module in your current project', detail: 'Clean code on a small project beats messy ambition on a big one.' },
  ],
  apply: (p) => [
    { title: `Save 3 open roles at ${p.target?.company || 'your dream'}-tier companies`, detail: 'Keep the list somewhere you will actually reopen.' },
    { title: 'Send 2 tailored applications — first line customized', detail: 'Tailored first lines beat volume. Reference one real thing about the company.' },
    { title: 'Update one resume bullet for what you shipped this week', detail: 'Numbers and outcomes, not responsibilities.' },
    { title: 'Follow up on one pending application, politely', detail: 'One nudge at seven days. Then move on.' },
  ],
  network: (p) => [
    { title: p.ambassador?.name ? `Send ${p.ambassador?.name || 'one senior from your college'} one specific question about recruiting at your circle companies` : 'Reach out to one senior from your college who works where you want to work', detail: 'One specific question beats "can you refer me".' },
    { title: 'Comment meaningfully on 3 posts from people in your target domain', detail: 'Visibility compounds. Add something, do not just react.' },
    { title: 'Reconnect with one batchmate who is also preparing', detail: 'Squads beat solo grinding. Compare notes, not scores.' },
    { title: 'Ask one alumnus for a 15-minute chat about their first year on the job', detail: 'People love talking about their work. Bring two real questions.' },
  ],
};

// ---------- the designed first 24 days: a real ramp ----------
// Each entry: { theme, tasks: [[category, title, detail, minutes]] }.
// Day 1 is a guided first commit (the wizard already walked them through
// cloning and VS Code); days 2-3 read the repo and run real commands.
// Recording and stage-fright work enter only around day 6, once the tools
// have proven themselves. Every day is still a little better than the last.
const DESIGNED_RAMP = [
  // Days 1-3 earn trust before they ask for any: prove the repo opens, the
  // commands run, the first commit lands. Nothing recorded, nothing spoken
  // to a camera — that (stage fright) work starts only once the tools are
  // real, around day 6.
  { theme: 'First day — your first commit', tasks: [
    ['ship', 'Make your first commit: fix one line in the README', 'Open the repo you cloned in VS Code, fix one line of the README — a typo, a clearer sentence, anything. The ticket walks you through the commands; if Git is new, tap \u201cI don\u2019t know Git\u201d. One commit, and today you are a contributor.', 15],
  ]},
  { theme: 'Point yourself somewhere', tasks: [
    ['learn', 'Write your one-line goal', 'One sentence: the role you want by the end of this plan. Put it where you will actually see it.', 5],
    ['ship', 'Run git log inside the company repo', 'Terminal, inside the repo folder: git log. Your commit from day one is on top. That is the project\u2019s heartbeat now.', 10],
  ]},
  { theme: 'Read before you write', tasks: [
    ['learn', 'Read the README and one source file', 'What does this project actually do? One sentence in your own words \u2014 that is today\u2019s whole win.', 15],
    ['interview', 'Explain it out loud', 'Thirty seconds to the room: what the project does. Nothing recorded \u2014 your voice just gets comfortable.', 5],
  ]},
  { theme: 'Your first AI habit', tasks: [
    ['learn', 'Ask AI one question using the three rules', 'Give it context (paste what you are working on), ask for a plan, then check one thing it said. That loop is the job skill.', 15],
    ['interview', 'Explain what you asked, out loud', 'Five sentences, spoken to the room. Not recorded yet — that comes when the work is warm.', 10],
  ]},
  { theme: 'Read code like an engineer', tasks: [
    ['learn', 'Read one small open-source file', 'Any repo, any file. One sentence: what does it do?', 20],
    ['interview', 'Explain that file in 60 seconds, out loud', 'You already read it. Say it once, to the room — still nothing recorded.', 10],
    ['ship', 'Write three lines about it', 'A README-style note: file name, what it does, one thing you learned.', 10],
  ]},
  { theme: 'Write code daily', tasks: [
    ['ship', 'Write any tiny program that runs', 'Ten lines counts. A calculator, a to-do, anything that executes.', 20],
    ['learn', 'Teach it back in writing', 'Five lines: what does your program do, what tripped you?', 10],
    ['interview', 'Record one line about how it felt', 'One sentence. This is the confidence rep.', 5],
  ]},
  { theme: 'Week one review', tasks: [
    ['interview', 'Record: your first week in five sentences', 'What did you do, what surprised you, what is next.', 15],
    ['network', 'Show one thing you made to one friend', 'WhatsApp counts. Showing work is a career skill.', 10],
  ]},
  { theme: 'The daily rhythm', tasks: [
    ['learn', 'Learn one core programming concept', 'Variables, loops, functions — pick the one you are shakiest on. One page of notes.', 20],
    ['ship', 'Change one line in any program you wrote', 'Break it, then fix it. Reading errors is the real skill.', 15],
    ['interview', 'Explain today’s concept out loud', 'Two minutes to the recorder. If you get stuck, you found your gap.', 10],
  ]},
  { theme: 'Arrays, gently', tasks: [
    ['learn', 'Solve 2 easy array problems', 'Any site, easy tag. Do not time yourself yet — just finish them.', 25],
    ['interview', 'Explain one solution out loud', 'Not the code — the idea. Thirty seconds.', 10],
    ['ship', 'Commit both solutions to a repo', 'One repo: "daily-practice". Today it exists.', 10],
  ]},
  { theme: 'AI does the boring parts', tasks: [
    ['learn', 'Ask AI to explain one of your solutions', 'Paste your code: "explain this back, then tell me one way it could be simpler."', 15],
    ['ship', 'Apply one suggestion AI gave you', 'One change, run it, keep it if it works — say why you kept or rejected it.', 15],
    ['interview', 'Record: did AI help or mislead today?', 'One honest sentence. Judgment is the skill.', 5],
  ]},
  { theme: 'Write so people read', tasks: [
    ['learn', 'Write a 5-line README for your daily-practice repo', 'What it is, how to run it. You will thank yourself in interviews.', 15],
    ['interview', 'Record your 60-second self-intro', 'Name, what you build, what you want. Watch it once — do not delete it.', 15],
    ['network', 'Send your intro to one friend for one line of feedback', 'One question: "what is unclear?"', 10],
  ]},
  { theme: 'Strings and speaking', tasks: [
    ['learn', 'Solve 2 easy string problems', 'Same rules as arrays — easy tag, finish them.', 25],
    ['interview', 'Explain one solution like an interviewer asked', '"Walk me through your approach" — record it.', 10],
  ]},
  { theme: 'Week two review', tasks: [
    ['interview', 'Record: your second week in five sentences', 'Compare it to week one. Say one thing that improved.', 15],
    ['ship', 'Clean your repo: delete dead code, fix the README', 'Twenty minutes of tidying is a week of confidence later.', 15],
    ['network', 'Check in with your squad', 'One message: what you did this week. Squads work when people show up.', 5],
  ]},
  { theme: 'Search and trace', tasks: [
    ['learn', 'Learn one searching idea: linear vs binary', 'Draw both on paper. One sentence each: when would you pick which?', 20],
    ['ship', 'Trace one of your programs by hand', 'Paper, pen, values in columns. Debugging starts in the head, not the tool.', 15],
    ['interview', 'Record: explain binary search in 60 seconds', 'You drew it — now say it.', 10],
  ]},
  { theme: 'Break it on purpose', tasks: [
    ['ship', 'Break a working program in 3 ways and fix each', 'Comment out a line, pass a wrong type, off-by-one. Error messages are friends.', 20],
    ['learn', 'Write down the 3 errors and what fixed them', 'This becomes your personal debugging doc.', 10],
    ['interview', 'Explain your favourite error out loud', 'One minute. You will tell this story in an interview someday.', 5],
  ]},
  { theme: 'Ask better questions', tasks: [
    ['learn', 'Ask AI one question about yesterday’s errors', 'Paste the error and your code. Ask for the reasoning, not the fix.', 15],
    ['ship', 'Apply one AI idea and verify it with a run', 'The verify step is what makes you an engineer, not a copy-paste.', 15],
    ['interview', 'Record: the question you asked and the answer you checked', 'Thirty seconds.', 5],
  ]},
  { theme: 'Data you can see', tasks: [
    ['ship', 'Store something: write a small file from a program', 'A to-do list, a score table — write it, read it back, print it.', 20],
    ['learn', 'Learn what a function signature is', 'Input, output, one job. Find one example in code you already wrote.', 15],
    ['interview', 'Explain one function of yours out loud', 'What goes in, what comes out, why it exists.', 10],
  ]},
  { theme: 'Week three review', tasks: [
    ['interview', 'Record: week three in five sentences', 'Name one thing you now do without fear that scared you on day 1.', 15],
    ['network', 'Show your repo to one friend or your squad', 'A fresh pair of eyes finds what you stopped seeing.', 10],
  ]},
  { theme: 'Think out loud, part one', tasks: [
    ['learn', 'Solve one easy problem talking continuously', 'Record while solving. Silence is the enemy in interviews.', 20],
    ['interview', 'Listen back: where did you go quiet?', 'Note the exact moment. That is tomorrow’s practice target.', 10],
    ['ship', 'Commit the solution with a one-line note', 'The note is the habit.', 5],
  ]},
  { theme: 'Think out loud, part two', tasks: [
    ['interview', 'Redo yesterday’s problem out loud, smoother', 'Same problem. Better narration. Second time is always better.', 20],
    ['learn', 'Learn one SQL or DBMS basic: SELECT from one table', 'Any tool. One query, one result.', 20],
    ['interview', 'Record: read your query out loud and explain it', 'Ten sentences max.', 10],
  ]},
  { theme: 'Your first project idea', tasks: [
    ['ship', 'Write the 5-line plan for your first small project', 'What it does, who uses it, one page. Show it to no one yet.', 20],
    ['learn', 'Ask AI to poke one hole in your plan', 'Give it the plan; ask for the weakest assumption. Then write one sentence back.', 10],
    ['network', 'Tell one friend what you are building', 'Saying it out loud makes it real.', 5],
  ]},
  { theme: 'Prove it to yourself', tasks: [
    ['interview', 'Do 1 timed mock question', 'First timed one. Twenty minutes, out loud, record it. Rough is expected — finishing is the win.', 20],
    ['ship', 'Start the project: one working function', 'From the plan. Just one function that runs.', 20],
  ]},
  { theme: 'Ship something small, whole', tasks: [
    ['ship', 'Finish one tiny thing end to end', 'One function, a README line, a commit — small and COMPLETE beats big and abandoned.', 25],
    ['learn', 'Ask AI to review your tiny thing', 'Paste it: "one thing that would break this?" Then verify its answer yourself.', 15],
    ['interview', 'Record: your day in three sentences', 'Yesterday was five sentences. Today, three. Brevity is a skill.', 5],
  ]},
  { theme: 'Day 24: your story so far', tasks: [
    ['interview', 'Record a 2-minute pitch: you, your project, your next 66 days', 'Day 1 you could not do this. Play both recordings back to back.', 15],
    ['ship', 'Write one STAR story from the last 24 days', 'Situation, task, action, result — one bug you fixed or one thing you built. This is interview material now.', 15],
    ['learn', 'Write your plan for week 4', 'Three lines. You know yourself better than any generator now.', 10],
  ]},
];

/** Profile: { name, college, target:{role,company}, github, ambassador, dailyTime, selfRating } */
export function generatePlan(profile, startDateISO = new Date().toISOString().slice(0, 10)) {
  const p = profile || {};
  const role = p.target?.role || 'SDE';
  const company = p.target?.company || '';

  // The plan length the student chose at onboarding: 30 (sprint), 60
  // (season), or the 90-day full arc. Anything else falls back to 90 —
  // including every account created before the choice existed.
  const chosen = Number(p.planDays);
  const totalDays = [30, 60, 90].includes(chosen) ? chosen : TOTAL_DAYS;

  // The daily-time the student committed to caps how heavy any ramp day gets.
  const cap = parseDailyTime(p.dailyTime);

  const start = new Date(startDateISO + 'T00:00:00Z');
  const days = [];
  for (let i = 0; i < totalDays; i++) {
    const date = new Date(start.getTime() + i * 864e5).toISOString().slice(0, 10);
    const dayNo = i + 1;

    let theme;
    let tasks;
    if (dayNo <= DESIGNED_DAYS) {
      // The designed ramp: every day a little better than the last.
      const spec = DESIGNED_RAMP[i];
      theme = spec.theme;
      tasks = spec.tasks.map(([category, title, detail, minutes], slot) => ({
        id: `${date}:${category}:${slot}`,
        category,
        title,
        detail,
        minutes,
      }));
    } else {
      // The season arc continues: build → polish → apply → reps.
      const weekIdx = Math.min(ARC_START_INDEX + Math.floor((dayNo - (DESIGNED_DAYS + 1)) / 7), WEEK_THEMES.length - 1);
      const wk = WEEK_THEMES[weekIdx];
      theme = wk.theme;
      tasks = wk.cats.map((category, slot) => {
        const pool = (TASK_TEMPLATES[category] || TASK_TEMPLATES.learn)(p);
        const t = pool[(i * 3 + slot) % pool.length];
        return {
          id: `${date}:${category}:${slot}`,
          category,
          title: t.title,
          detail: t.detail,
          minutes: Math.min([20, 30, 45][slot % 3], Math.max(15, cap)),
        };
      });
    }

    // Fit the day inside the student's committed daily time (keep at least
    // one task; trim from the bottom, shrink minutes first).
    tasks = fitToCap(tasks, cap);

    days.push({
      day: dayNo,
      date,
      week: Math.floor(i / 7) + 1,
      theme,
      tasks,
    });
  }
  return {
    startedAt: startDateISO,
    totalDays,
    target: { role, company },
    days,
  };
}

function parseDailyTime(text) {
  const m = String(text || '').match(/(\d+)\s*(hour|minute|min)/i);
  if (!m) return 45;
  const n = parseInt(m[1], 10);
  return m[2].toLowerCase().startsWith('hour') ? n * 60 : n;
}

function fitToCap(tasks, cap) {
  const total = tasks.reduce((n, t) => n + t.minutes, 0);
  if (total <= cap || tasks.length === 0) return tasks;
  // Shrink minutes proportionally, floor 5 each.
  const scale = Math.max(1, Math.floor((cap / total) * 100) / 100);
  let fitted = tasks.map((t) => ({ ...t, minutes: Math.max(5, Math.round(t.minutes * scale)) }));
  // Still over (floors ate the budget): drop the lightest tasks from the end.
  while (fitted.length > 1 && fitted.reduce((n, t) => n + t.minutes, 0) > cap) {
    fitted.pop();
  }
  return fitted;
}

function readPlans() {
  if (!existsSync(PLANS_FILE)) return {};
  try {
    return JSON.parse(readFileSync(PLANS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writePlans(plans) {
  mkdirSync(DATA_DIR, { recursive: true });
  const tmp = PLANS_FILE + '.tmp';
  writeFileSync(tmp, JSON.stringify(plans, null, 2));
  renameSync(tmp, PLANS_FILE);
}

// Bump when the ramp itself changes: stored plans on the old version
// regenerate — but only for students with no verified days yet, because
// history hooks a plan in place and a mid-plan swap would shift tasks
// under finished work.
const RAMP_VERSION = 3; // v3: day 1 is a guided first commit; setup verified in the wizard

/** Idempotent per version: an existing current-version plan (or any plan
 *  with history hooked into it) is never regenerated. */
export function ensurePlan(email, profile, startDateISO, hasHistory = false) {
  const plans = readPlans();
  const existing = plans[email];
  if (existing && (existing.version === RAMP_VERSION || hasHistory)) return existing;
  const plan = generatePlan(profile || {}, startDateISO);
  plan.version = RAMP_VERSION;
  plans[email] = plan;
  writePlans(plans);
  return plan;
}

export function getPlan(email) {
  const plans = readPlans();
  return plans[email] ?? null;
}
