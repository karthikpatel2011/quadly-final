/* Lesson: Linux permissions and users — builds directly on Linux basics.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Linux permissions and users',
  sections: [
    {
      kind: 'story',
      heading: 'One machine, many people',
      body: [
        'A laptop has one user. A server has many — accounts for every app, every admin, every service, all sharing one machine at once. Linux was born multi-user, back when a whole college shared one computer. So from day one it answers a hard question: who may touch what?',
        'Its answer is permissions. Every file knows its owner, its group, and exactly what each of them may do. Last lesson you walked the file tree with pwd, ls and cat. Now you learn the walls between the folders — and why attackers spend their lives trying to walk through them.',
      ],
    },
    {
      kind: 'terms',
      heading: 'The cast of characters',
      items: [
        ['User', 'One account on the machine, with a name, an ID and its own folder under /home.'],
        ['Root', 'The admin account — user ID 0. May read, change or delete anything, no walls apply.'],
        ['Group', 'A named team of users — a file can open its doors to a whole group at once.'],
        ['Others', 'Everyone on the machine who is neither the owner nor in the group.'],
        ['Permission', 'A flag on each file saying who may read it, write it, or run it.'],
        ['Least privilege', 'Give each account only the power its job needs — nothing more.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Reading a permission string',
      steps: [
        'Type ls -l in any folder — the long list prints one line per file, and each line starts with ten characters.',
        'The first character is the type: d means a directory, a dash means a plain file.',
        'The next nine characters are three groups of three: owner, group, others, in that order.',
        'Take rwxr-xr--. The first three, rwx, belong to the owner: read, write, and execute — full power.',
        'The middle three, r-x, belong to the group: they may read and run, but not change the file.',
        'The last three, r--, belong to others: they may only read — no writing, no running.',
        'After the letters come the owner\'s name and the group\'s name — arjun team, for example.',
        'So one line of ls -l tells you the type, the three walls, and who stands behind each door.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Three letters, three powers',
      rows: [
        ['Letter', 'Stands for', 'It lets you'],
        ['r', 'read', 'Open and copy a file\'s contents, or list the names inside a folder.'],
        ['w', 'write', 'Change the file — or delete it outright. This is the dangerous one.'],
        ['x', 'execute', 'Run the file as a program — or walk into a folder to reach what is inside.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'A family shop. The owner holds the full key: she opens, serves, and can change the locks — rwx. The staff have a working key: they may open up and serve customers but not touch the locks — r-x. Strangers outside can only window-shop: they may see the display, nothing more — r--. One shop, three levels of trust, written in nine letters.',
    },
    {
      kind: 'terms',
      heading: 'Two commands that move the walls',
      items: [
        ['chmod', 'Changes permissions — chmod g+w report.txt hands the group the write power.'],
        ['chown', 'Changes the owner — sudo chown priya report.txt hands the file to priya.'],
        ['ls -l', 'Lists files with their permissions, owner and group — the wall, written down.'],
        ['sudo', 'Runs a command as root — chown needs it, because taking someone\'s file is an admin act.'],
      ],
    },
    {
      kind: 'story',
      heading: 'Why attackers dream of root',
      body: [
        'Every wall on a Linux machine has one exception: root. Root reads any log, edits any setting, watches any user — the walls were built by root and do not bind it. That is why getting root is the prize: the moment an attacker becomes root, the machine stops being yours.',
        'So defenders play it mean with power. Services run as lowly accounts, not root. Admins use sudo for single commands instead of logging in as root. Every account holds only the power its job needs — least privilege. When a low account is stolen, the thief gets a corner of the shop, not the keys to the building.',
        'The attack that climbs from a small account to root has a name you will hear forever: privilege escalation. Permissions are the stairs it climbs — and the walls you will learn to check first.',
      ],
    },
    {
      kind: 'example',
      body: [
        'Back in the college lab: log in as yourself and type cat /home/sneha/notes.txt — permission denied. Sneha\'s files are hers; your account is nobody in her world. That wall is not a bug or a nagging teacher — it is the same wall that keeps a stolen web account from reading the whole server.',
        'Now type ls -l in a shared project folder. You can read every letter: which files you may change, which your group may only run, which the world may only peek at. Read the lines out loud once and the wall stops being mysterious — it is just nine characters per file.',
      ],
    },
    {
      kind: 'scenario',
      heading: 'You\'re on the job',
      body: [
        'A SOC alert says a website uploaded a strange file to /tmp on the company server. You run ls -l /tmp and see -rwxr-xr-- 1 www-data www-data shell.php. Read it like a pro: a program (x for the owner), owned by the web server\'s own account, and — there it is — the group can run it too.',
        'A file that runs, sitting in the folder anyone can write to, owned by the web account — that combination is exactly what least privilege exists to stop. You note the file, its owner, its permissions, and raise the ticket. The next lesson adds Windows to your toolkit; the walls here were your first real clue.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'In rwxr-xr--, what may the group do?',
          options: ['Read, write and execute', 'Read and execute, but not write', 'Read only'],
          answer: 1,
          why: 'Middle three letters are the group: r-x means read and run, the dash hides the write power.',
        },
        {
          q: 'Which account on Linux can ignore every permission wall?',
          options: ['Any user in /home', 'The group owner', 'Root'],
          answer: 2,
          why: 'Root is user ID 0 — walls do not bind it, which is exactly why attackers want it.',
        },
        {
          q: 'Which command gives the group write access to report.txt?',
          options: ['chmod g+w report.txt', 'chown team report.txt', 'cat report.txt'],
          answer: 0,
          why: 'chmod changes the permission letters; g+w adds write for the group.',
        },
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Linux is multi-user by design: every file knows its owner, group, and what others may do.',
        'Read ls -l output in threes: owner, group, others — rwx in full, a dash where a power is missing.',
        'r is read, w is write, x is execute — w deletes, x runs; respect both.',
        'chmod changes what each group may do; chown changes who owns the file.',
        'Root is the admin with no walls — attackers dream of it, so defenders keep it rare and use sudo.',
      ],
    },
    {
      kind: 'remember',
      points: [
        'Least privilege starts here: every account gets only the power its job needs.',
        'A stolen low account should reach a corner, not the building — permissions are the wall.',
        'Climbing from low account to root is privilege escalation — the phrase returns in every attack lesson.',
      ],
    },
  ],
};
