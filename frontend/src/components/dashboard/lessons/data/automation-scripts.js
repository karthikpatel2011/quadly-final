/* Lesson: Automation scripts (LAB) — cloud security track, lesson 5.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Automation scripts',
  sections: [
    {
      kind: 'story',
      heading: 'Clicks don\'t scale',
      body: [
        'A company with ten buckets can be checked by hand. A company with three thousand buckets, hundreds of users, and accounts across regions cannot — nobody clicks three thousand times before lunch, and nobody stays consistent while trying.',
        'So cloud work at scale is scripts, not clicks. A script checks all three thousand buckets in the time it takes to pour chai, checks them the same way every time, and can run nightly while you sleep. This lesson is your first one.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['CLI', 'Command Line Interface — type commands like aws s3 ls to drive the cloud from a terminal.'],
        ['Read-only command', 'A command that only looks — it lists or describes things and changes nothing.'],
        ['SDK', 'Software Development Kit — libraries (like Python\'s boto3) that let your code call the same cloud APIs.'],
        ['Credential profile', 'A named set of keys stored locally by the CLI, so scripts never hardcode them.'],
        ['Inventory', 'A complete list of what exists — every bucket, user, VM, and open port in the account.'],
        ['Billing alarm', 'A budget alert that emails you when spend crosses a limit. Set it before running anything.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'Using only the console is going everywhere on foot — careful, tiring, impossible to repeat exactly. Scripts are learning to drive: the first week is clumsy, and after that you cover in ten minutes what walking took a day. Professional cloud teams drive everywhere — and never start the car before checking the brakes.',
    },
    {
      kind: 'flow',
      heading: 'Mini-lab: your first cloud audit',
      steps: [
        'Create a practice account: a fresh free-tier account on one provider — not your employer\'s, not a client\'s.',
        'Set the guardrails first: enable MFA on the account root and create a billing alarm at a small limit.',
        'Install the CLI: for AWS, pip install awscli, then confirm it with aws --version.',
        'Create an IAM user for yourself with read-only permissions only, generate its access keys, and store them with aws configure.',
        'List the inventory: aws s3 ls shows your buckets; aws iam list-users shows your users.',
        'Check exposure: aws iam get-account-summary shows account-wide settings; aws s3api get-public-access-block shows whether public access is blocked on each bucket.',
        'Write down what came back — three commands, three results. That notebook page is your first audit report.',
      ],
    },
    {
      kind: 'example',
      heading: 'What came back for a fresh account',
      body: [
        'On a new free-tier account the results are usually boring — and boring is the point. aws s3 ls returns no buckets, or one test bucket. list-users shows only your lab user. The public-access block shows everything blocked. You have just done, end to end, what an auditor does: define scope, gather inventory, check exposure, record results.',
        'Now imagine those same commands running nightly across a company with 3,000 buckets. A new public bucket is caught by breakfast. That nightly script is a real, paid cloud security job — and you have just run its smallest version yourself.',
      ],
    },
    {
      kind: 'story',
      heading: 'Python + boto3: same power, in loops',
      body: [
        'The CLI checks one thing per command. The SDK — boto3 in Python — lets you loop: connect to the account, list every bucket, and for each one ask "is public access blocked?", printing a table of every bucket that fails. Ten lines of Python replaces three thousand clicks, and the same pattern — list, check, report — extends to users, open ports, and encryption settings.',
        'You do not need to be a software engineer. If you can write a for loop and an if statement, you can write an audit script — and showing one in an interview beats ten certificates.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Cloud work at scale is scripts, not clicks — consistent, repeatable, nightly.',
        'Learn one CLI: list buckets, list users, check public access.',
        'Python + boto3 turns three commands into a loop over everything.',
        'Read-only first — your early scripts only list and describe, never modify or delete.',
        'Never run scripts against a real employer account while learning — separate practice account, always.',
        'Credentials live in the local profile or environment variables — never inside the script, never in GitHub.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'The interview question comes: "Have you used the cloud CLI?" Answer with the story, not just the yes. "I set up a free-tier account, gave myself a read-only IAM user, and ran a three-command audit — inventory, users, public-access status. Then I rewrote it in Python with boto3 to loop over buckets."',
        'The interviewer hears: this person has done the actual job at beginner scale, with the safety habits already in place. That is the whole point of this lab.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'aws s3 ls is safe for a beginner because it…',
          options: ['It is read-only — it lists and changes nothing', 'It runs without any setup', 'It deletes only test buckets'],
          answer: 0,
          why: 'It is a read-only command: it lists what exists and touches nothing. Read-only first is the guardrail.',
        },
        {
          q: 'Where do CLI credentials belong?',
          options: ['In the script file itself', 'In the local credential profile, never committed', 'In the README for teammates'],
          answer: 1,
          why: 'The safe home is the local credential profile or environment variables — never inside a script or a repo.',
        },
        {
          q: 'The right first target for practice scripts is…',
          options: ['Your employer\'s production account', 'The biggest account you can find', 'Your own free practice account'],
          answer: 2,
          why: 'Never run scripts against a real employer account while learning — separate practice account, always.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Scripts scale; clicks do not. Same check, three thousand times, identically.',
        'One CLI, three commands: list buckets, list users, check public access.',
        'boto3 = the same audit in a Python loop.',
        'Read-only first, practice account only, credentials never committed.',
      ],
    },
  ],
};
