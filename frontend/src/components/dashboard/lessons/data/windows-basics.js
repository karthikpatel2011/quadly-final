/* Lesson: Windows basics — completes the two-OS foundation started with Linux basics.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Windows basics',
  sections: [
    {
      kind: 'story',
      heading: 'Where the people are',
      body: [
        'You now walk Linux servers. So why Windows? Look around: the office desks, the college lab PCs, the laptops of nearly every bank and shop you know — they run Windows. The servers may be Linux, but the people sit in front of Windows.',
        'That makes Windows the front line. Phishing — fake emails tricking users into clicking — lands on Windows machines, because that is where the people are. Most attacks start not on the server in a datacentre but on one employee\'s desk in Noida or Kochi.',
        'A defender needs both languages: Linux for the servers, Windows for the humans. The ideas you already own — users, permissions, logs — exist here too, wearing different names.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Accounts, power, and the are-you-sure popup',
      items: [
        ['User account', 'One person\'s door into the machine — name, password, and a power level.'],
        ['Administrator', 'The powerful account type — can install software, change settings, touch any file.'],
        ['Standard user', 'The everyday account type — can work and browse, but cannot change the machine itself.'],
        ['UAC', 'User Account Control — the dim-screen popup asking "are you sure?" before anything runs with admin power.'],
        ['Registry', 'One huge settings database for all of Windows — where the machine remembers how to behave.'],
        ['Event Viewer', 'Windows\' log book — every login, crash and warning, written down and readable.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Reading the Windows log book',
      steps: [
        'Press the Windows key, type Event Viewer, and press Enter — the log book opens.',
        'On the left, open Windows Logs — Application, Security and System are the shelves you will visit most.',
        'Click Security: here Windows writes who logged in, when, and from where.',
        'Logons that succeeded carry event ID 4624; failed attempts carry event ID 4625.',
        'On the right, click Filter Current Log and enter 4625 to see only the failures.',
        'A hundred 4625 events on one account in two minutes is not forgetfulness — it is someone guessing a password.',
        'Same story as /var/log on Linux: the log book was writing the whole time; you just had to open it.',
      ],
    },
    {
      kind: 'analogy',
      text: 'UAC is the OTP of Windows. You hate typing it, yet when a payment you never made asks for an OTP, you thank it. Same deal on the desk: a popup should appear only when you or your software asks for admin power. A popup with nothing running — that is a stranger at the OTP step.',
    },
    {
      kind: 'terms',
      heading: 'What is running right now',
      items: [
        ['Process', 'One running program — every app and background task on the machine is one.'],
        ['PID', 'Process ID — the number Windows gives each process, so you can point at one exactly.'],
        ['Task Manager', 'Ctrl+Shift+Esc — the list of every running process, with CPU and memory use.'],
        ['Background process', 'A process with no window — doing quiet work; the ones malware hides among.'],
      ],
    },
    {
      kind: 'example',
      body: [
        'It is 11 am at a Bengaluru office. A finance colleague gets an email: "Your salary slip for December" — with a file attached. She is on a standard user account, so even if she double-clicks something nasty, UAC should pop up before it can install itself deeply. The popup is not a nuisance; it is the second chance after the email failed.',
        'The drill she learned in awareness training: no install today? A UAC popup appearing anyway means press No and call IT. That one habit — reading the popup instead of clicking Yes — stops a whole family of attacks on the machine you are sitting at.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Same jobs, two machines',
      rows: [
        ['Job', 'On Linux', 'On Windows'],
        ['Personal folders', '/home/arjun', 'C:\\Users\\arjun'],
        ['Machine-wide settings', 'Files under /etc', 'The registry, edited with regedit'],
        ['System logs', 'Files under /var/log', 'Event Viewer'],
        ['List of running programs', 'ps or top in a terminal', 'Task Manager'],
        ['Admin power', 'sudo before one command', 'UAC popup, or an Administrator account'],
        ['Failed login evidence', 'auth.log lines', 'Security log, event ID 4625'],
      ],
    },
    {
      kind: 'scenario',
      heading: 'You\'re on the job',
      body: [
        'Ticket: a user in Hyderabad says his laptop "runs slow and the fan is loud." You take remote access and press Ctrl+Shift+Esc. Task Manager opens — sorted by CPU, one process you cannot name is eating forty percent, launched from the user\'s own folder in C:\\Users.',
        'You note the name and the PID, then open Event Viewer and filter the Security log for 4625: forty failed logins on his account last night, from outside office hours. Slow laptop and failed logins together read like a story, not a coincidence. You have two Windows clues in hand — enough to raise a real incident, not just a "restart it" ticket.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A popup dims the screen and asks for admin permission — but the user installed nothing. What is the right move?',
          options: ['Click Yes quickly', 'Press No and report it', 'Restart the laptop'],
          answer: 1,
          why: 'UAC should appear only when something asks for admin power. Nothing running means someone else is asking.',
        },
        {
          q: 'Which tool shows every running process with its CPU use?',
          options: ['Event Viewer', 'Registry Editor', 'Task Manager'],
          answer: 2,
          why: 'Ctrl+Shift+Esc opens Task Manager — the live list of processes, PIDs and resource use.',
        },
        {
          q: 'You want proof of failed login attempts on a Windows machine. Where do you look?',
          options: ['Event Viewer, Security log, ID 4625', 'C:\\Users\\Desktop', 'Task Manager'],
          answer: 0,
          why: 'Event Viewer is the log book; event ID 4625 marks each failed logon — the brute-force fingerprint.',
        },
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Windows owns the desks — offices, colleges, banks — so it takes the phishing that aims at people.',
        'Standard user for daily work, Administrator for change, UAC as the checkpoint between them.',
        'The registry is one settings database; Event Viewer is one log book — the SOC reads both.',
        'Task Manager lists running processes; an unknown name with high CPU is a question, not an answer.',
        '4624 means a logon worked; 4625 means it failed — the numbers come up in every Windows investigation.',
      ],
    },
    {
      kind: 'remember',
      points: [
        'Same map, new names: /home is C:\\Users, /var/log is Event Viewer, ps is Task Manager, sudo is UAC.',
        'Read the popup before you click it — the are-you-sure screen is a tripwire, not a nuisance.',
        'You now speak both machine languages: Linux for the servers, Windows for the people.',
      ],
    },
  ],
};
