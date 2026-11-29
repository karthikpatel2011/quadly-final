/* Lesson: Linux basics — the step after networking basics.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Linux basics',
  sections: [
    {
      kind: 'story',
      heading: 'From cables to the machine itself',
      body: [
        'Last lesson you followed packets across the internet. Now zoom in to one machine at the end of that wire. Before you can defend a machine, you must be able to walk into it — and walking into a machine means one thing here: the terminal.',
        'First, meet the operating system, or OS. Windows, Ubuntu, Android — every computer runs one. The OS is the manager of the machine: it shares the screen, keyboard, memory, disk and network card between all the programs, and decides who gets what.',
        'Why Linux, and why now? Most servers on the internet run Linux — the websites, the databases, the cloud machines you met last lesson. The machines you will defend, and attack in tests, mostly speak Linux. That is why security people live in the terminal: on a server there is often no desktop at all, just text.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear from now on',
      items: [
        ['Operating system (OS)', 'The manager program running a machine — it divides the hardware between all apps.'],
        ['Kernel', 'The OS core that actually touches the hardware — memory, disk, network card.'],
        ['Terminal', 'A window where you type commands as text and the machine answers in text.'],
        ['Shell', 'The program inside the terminal that reads your command and runs it — bash on Ubuntu.'],
        ['Prompt', 'The short line shown when the terminal is ready — like arjun@quadly:~$'],
        ['Server', 'A machine that answers requests over the network, as you learned last lesson. Most run Linux.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'A graphical interface is a receptionist: friendly, but you can only ask for what the menus offer. The terminal is a walkie-talkie straight to the machine\'s manager — you say exactly what you want in one line, and it answers in text. Fewer middlemen, more power, and a written record of everything you said.',
    },
    {
      kind: 'flow',
      heading: 'Your first five minutes in a terminal',
      steps: [
        'On an Ubuntu laptop press Ctrl, Alt and T together — a dark window opens with a prompt waiting.',
        'The prompt says who and where you are: arjun@quadly:~$ means user arjun, machine quadly, home folder.',
        'Type pwd and press Enter — it prints /home/arjun, the folder you are standing in right now.',
        'Type ls and press Enter — it prints the names of the files and folders right here.',
        'Type cd Documents and press Enter — you walk into Documents; pwd now prints /home/arjun/Documents.',
        'Type cd .. to walk back up one level — two dots always mean the folder above.',
        'Type cat notes.txt — the file\'s contents print straight into the terminal, no editor opened.',
        'Every command has the same shape: the command first, then options, then the thing it acts on.',
      ],
    },
    {
      kind: 'terms',
      heading: 'The big eight: look and move',
      items: [
        ['pwd', 'Prints the folder you are standing in — /home/arjun right after login.'],
        ['ls', 'Lists what is in the current folder — names printed line by line.'],
        ['cd', 'Changes your folder — cd /var/log walks you straight into the logs folder.'],
        ['cat', 'Prints a whole file into the terminal — cat /etc/hostname prints the machine\'s name.'],
      ],
    },
    {
      kind: 'terms',
      heading: 'The big eight: make, delete, escalate',
      items: [
        ['mkdir', 'Makes a new folder — mkdir recon prints nothing, but the folder recon now exists.'],
        ['touch', 'Creates an empty file — touch scan.txt prints nothing, but the file now exists.'],
        ['rm', 'Removes a file for good — rm scan.txt deletes it; there is no recycle bin to undo.'],
        ['sudo', 'Runs one command as the admin — sudo cat /var/log/auth.log reads a file normal users cannot.'],
      ],
    },
    {
      kind: 'compare',
      heading: 'The file tree — one tree, four branches to know',
      rows: [
        ['Folder', 'What lives there', 'Why a defender opens it'],
        ['/', 'The top of the whole tree — every folder on the machine hangs below it.', 'Paths on servers always start here, like /var/log.'],
        ['/home', 'One personal folder per user — /home/arjun, /home/priya.', 'An intruder\'s leftover files often hide in a user\'s home folder.'],
        ['/etc', 'Settings for the whole machine — users, network, services.', 'Changed settings are a classic sign someone tampered with the box.'],
        ['/var/log', 'Logs the system writes as it works — logins, errors, events.', 'Your first stop when hunting what happened, and when.'],
        ['/tmp', 'Scratch space anyone can write to — wiped clean on reboot.', 'Malware loves /tmp because nothing there needs installing.'],
      ],
    },
    {
      kind: 'example',
      body: [
        'Walk into a college lab and many machines dual-boot Windows and Ubuntu — Ubuntu is free, so labs love it. Press Ctrl+Alt+T on the Ubuntu side and you hold the same terminal that runs servers worth lakhs. Start with the readers — pwd, ls, cd, cat. They only look at things; they cannot break anything.',
        'The makers are mkdir and touch — they only add. rm deletes for good, so practise it only on files you made yourself, inside /tmp if you are unsure. sudo is the one to respect: it can change anything on the machine, so you type it only when you know exactly why.',
      ],
    },
    {
      kind: 'scenario',
      heading: 'You\'re on the job',
      body: [
        'Day one at a SOC in Pune. A senior pings you: "Pull the login log off the Ubuntu web server and find the failed logins." You open a terminal, type cd /var/log, then cat auth.log — the machine prints every login attempt, line by line. One folder walk, one file read: two commands from the big eight.',
        'Notice what you did not need: no mouse, no desktop, no software install. Before your next break, run all eight on the Command Trainer bench — the hands-on Lab attached to this step on your Quadly path. The next lesson assumes your fingers already know them.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'You just opened a terminal. Which command tells you which folder you are standing in?',
          options: ['ls', 'pwd', 'cat'],
          answer: 1,
          why: 'pwd prints the present working directory — for your user it starts with /home.',
        },
        {
          q: 'Which command prints a file\'s contents without opening any editor?',
          options: ['cat', 'mkdir', 'touch'],
          answer: 0,
          why: 'cat dumps the whole file straight into the terminal — perfect for logs and quick reads.',
        },
        {
          q: 'A log file refuses to open, saying permission denied. Which command likely comes first?',
          options: ['rm', 'touch', 'sudo'],
          answer: 2,
          why: 'sudo runs the command with admin power — needed when a file is off-limits to normal users.',
        },
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'The OS manages the machine; the terminal is how you talk to it directly, one line at a time.',
        'Most servers run Linux, so defenders live in the terminal — it is the workplace, not a bonus.',
        'The big eight: pwd, ls, cd, cat, mkdir, touch, rm, sudo.',
        'pwd, ls, cd, cat read; mkdir and touch create; rm deletes for good; sudo acts as the admin.',
        'Everything hangs off one root folder / — /home for users, /etc for settings, /var/log for logs.',
      ],
    },
    {
      kind: 'remember',
      points: [
        'Command shape: command, options, target — pwd, ls and cd are your eyes and legs in the tree.',
        'Readers are safe, rm is permanent, sudo is powerful — respect them in that order.',
        'Practise the eight on the Command Trainer bench before the next lesson: permissions assume you can already walk the tree.',
      ],
    },
  ],
};
