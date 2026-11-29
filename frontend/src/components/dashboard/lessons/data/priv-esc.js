/* Lesson: Privilege escalation (attacker track). Pure data. */

export default {
  title: 'Privilege escalation',
  sections: [
    {
      kind: 'story',
      heading: 'Inside the building, still outside the vault',
      body: [
        'You got a shell. Do not celebrate yet — read your prompt. On a lab Linux box it probably says www-data, a low account built to do one job, like a receptionist with keys to the lobby only. Owning the machine means root on Linux, or SYSTEM and Administrator on Windows, and right now you are floors below that.',
        'Privilege escalation — privesc — is the climb from landed user to machine owner. Its first secret is anticlimactic: escalation is not a hack. It is enumeration. You read the machine until it tells you which of its own settings will lift you up.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Climbing vocabulary',
      items: [
        ['Privesc', 'Privilege escalation — climbing from a low-privilege account to a more powerful one.'],
        ['Root / SYSTEM', 'The all-powerful accounts on Linux and Windows. Privesc\'s destination.'],
        ['SUID binary', 'A Linux program that runs with its owner\'s privileges, not yours — sometimes root\'s.'],
        ['sudo -l', 'The command listing which programs you may run as other users. Misconfigs confess here.'],
        ['Cron job', 'A scheduled task that runs automatically, often as root. A writable one is a free escalation.'],
        ['World-writable file', 'A file any user can modify. If root\'s automation reads it, root executes what you write.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Enumerating a Linux box for the climb',
      steps: [
        'Know yourself first: whoami, id, sudo -l. The machine answers with your name, your groups, and what sudo forgives.',
        'Hunt SUID binaries: find / -perm -4000 lists programs running as their owner. Anything unexpected running as root is a lead.',
        'Read scheduled tasks. If a cron job runs as root and executes a script you can write, root runs your file on schedule.',
        'Check world-writable files and directories — especially anything root\'s scripts or services read later.',
        'Read configs and histories: database passwords, API keys, .bash_history. Credentials are the shortcut to everywhere.',
        'Check the platform: uname -a for the kernel version, plus which services are running unpatched.',
        'One confirmed path is enough. Convert it to root, then stop and document exactly how you did it.',
      ],
    },
    {
      kind: 'example',
      body: [
        'The classic misconfig: on a lab machine, sudo -l answers that you may run vim as root with no password. Vim can spawn a shell — and a shell launched from root\'s vim is a root shell. One command, one mistake, game over. Admins grant "just this tool" and forget tools have escape hatches.',
        'Windows machines fail differently. Unpatched services leave kernel-level holes that public exploits climb straight through. And administrators leave keys lying around: passwords in scripts, saved RDP sessions, credentials stored in the registry. Read the machine, take the keys.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Same climb, two systems',
      rows: [
        ['Pattern', 'On Linux', 'On Windows'],
        ['Misconfigured tools', 'sudo -l shows commands you can abuse', 'Elevated install settings, weak service paths'],
        ['Scheduled work', 'Writable cron jobs running as root', 'Writable scheduled tasks or services'],
        ['Left-out secrets', '.bash_history, config files with passwords', 'Stored credentials, saved RDP, registry secrets'],
        ['Missing patches', 'Old kernel with known local exploits', 'Unpatched services, known kernel exploits'],
      ],
    },
    {
      kind: 'story',
      heading: 'Why the SOC cares',
      body: [
        'Now flip the lens: you are the defender watching a machine. Privesc is noisy. SUID hunting spawns streams of find processes. A user suddenly running sudo at 3 a.m. writes auth logs. Editing cron touches file timestamps and audit trails. A shell escape from vim shows up in the process tree.',
        'Defenders hunt exactly these traces. That is why your privesc notes matter beyond the lab: they tell the SOC which logs to watch. When you escalate on a lab box, note what would have alerted on you — that note is SOC gold.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Getting in is not owning it: you land low and climb to root or SYSTEM.',
        'Enumeration IS the escalation — read the machine; it confesses its own weaknesses.',
        'Linux patterns: SUID binaries, sudo -l misconfigs, writable cron jobs, world-writable files.',
        'Windows patterns: unpatched services, kernel exploits, stored credentials.',
        'Privesc leaves traces — logs, process trees, file changes — and SOC analysts hunt those traces.',
        'Permission rule: the lab machine is yours to climb. Real machines never are.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'Lab box, shell as a low user. You run sudo -l: this account may run /usr/bin/find as root with no password. Find can execute other commands — a documented escalation. You use it once, confirm with a root-level whoami, and screenshot both the sudo -l output and the proof.',
        'Then you drop back to the low shell. Your report line writes itself: "Local privilege escalation via sudo find misconfiguration. Fix: restrict the sudoers entry." Clean, reproducible, restrained.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'On Linux, which command lists what you may run as other users?',
          options: ['whoami', 'sudo -l', 'uname -a'],
          answer: 1,
          why: 'sudo -l prints your sudo rights — the single fastest privesc lead.',
        },
        {
          q: 'A SUID binary is dangerous when…',
          options: ['It is rarely used', 'It is very large', 'It runs as root and can be pushed beyond its intended job'],
          answer: 2,
          why: 'Root-owned SUID programs that can do more than designed are free escalations.',
        },
        {
          q: 'Why does the SOC care about privesc?',
          options: ['It only affects Windows', 'It leaves traces — logs, processes, file changes — defenders hunt for', 'It slows the network down'],
          answer: 1,
          why: 'Every escalation step writes evidence that trained defenders can find.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'A low shell is a corridor, not a destination — enumerate until the machine shows you the stairs.',
        'Five checks, in order, every time: sudo -l, SUID files, cron, credentials, patch level.',
      ],
    },
  ],
};
