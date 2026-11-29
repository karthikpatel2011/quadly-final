/* Lesson: Logs and log analysis (SOC track).
   Pure data — the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Logs and log analysis',
  sections: [
    {
      kind: 'story',
      heading: 'Every machine writes a diary',
      body: [
        'It is 22:00 and your shift just started. The room is quiet, but the machines are not. Every server, laptop, and firewall on the network is writing down what happens to it — line by line, all day.',
        'These records are logs. A login, a failed password, a file deleted, a USB plugged in — the machine notes each event as it happens. Logs are the machine\'s diary, and unlike people, machines never forget and never guess.',
        'When something breaks — or someone breaks in — the diary is where the truth lives. Reading it well is the first core skill of an analyst on duty.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll see in every log',
      items: [
        ['Log', 'A timestamped record of an event a machine saw. Together, logs are the machine\'s diary.'],
        ['Log entry', 'One line or record — a single event, such as one failed login attempt.'],
        ['Timestamp', 'The exact date and time of the event. It orders the story and exposes odd hours.'],
        ['Auth log', 'The log of authentication: logins, logouts, sudo use, and SSH attempts.'],
        ['Syslog', 'The standard Linux way of filing logs under /var/log, so tools know where to read.'],
        ['grep', 'A Linux command that prints only lines matching a word — a searchlight for text.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Anatomy of one log line',
      steps: [
        'Every useful log line answers the same five questions, in the same order.',
        'When: the timestamp comes first — 2026-11-29T03:12:41 — so events can be ordered and compared.',
        'Who: the account or process involved — root, sshd, or a username like priya.',
        'What: the action itself — a login attempt, a sudo command, a password change, a file delete.',
        'From where: the source IP or hostname, telling you which machine sent the event.',
        'Result: success or failure. On a good day, the failures are the interesting lines.',
      ],
    },
    {
      kind: 'story',
      heading: 'Where the diary lives',
      body: [
        'On Linux, auth events land in /var/log/auth.log — you already know the folder. Open it and you will see sudo commands, SSH attempts, and every failed password, each with a username and source IP attached.',
        'On Windows, the same story lives in Event Viewer. It files events by Event ID: a successful login is Event ID 4624, a failed one is 4625. Same five questions, different shape — structured records instead of plain text lines.',
        'You do not memorise every ID or file. You carry the five questions with you, and the tools change around you.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Linux auth.log vs Windows Event Viewer',
      rows: [
        ['Where it lives', '/var/log/auth.log', 'Event Viewer (eventvwr)'],
        ['Shape', 'Plain text lines, read directly', 'Structured records tagged with Event IDs'],
        ['A failed login', 'A line saying "Failed password"', 'Event ID 4625'],
        ['Typical content', 'sudo use, SSH attempts, su switches', 'Logons, service starts, policy changes'],
        ['How you search', 'grep from the terminal', 'Filter and Find in the GUI'],
      ],
    },
    {
      kind: 'analogy',
      text: 'A night watchman at a hostel gate. He does not remember every student, but he knows the pattern: the same thirty faces return by 23:00, the mess opens at 08:00, deliveries come in the afternoon. Because he knows the normal day, a stranger at 03:00 makes him look up at once. Logs give every machine that same memory — and give you the pattern. You cannot spot weird until you know normal.',
    },
    {
      kind: 'example',
      body: [
        'Here is a normal minute in a college server room, seen from the analyst\'s chair. sshd accepts two logins from the lab subnet at 10:04. A developer named ravi runs sudo at 10:06 and succeeds. Nothing moves at all between 23:00 and 07:00. That quiet is the baseline your eye learns first.',
        'Now the flashlight. To pull the failures out of a day of noise, one line does it: grep "Failed password" /var/log/auth.log. One command, one filter, and only the suspect lines remain. It is usually the first tool you reach for in a shift.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Logs are the machine\'s diary — timestamped, complete, and honest.',
        'Every log line answers five questions: when, who, what, from where, result.',
        'Linux auth events live in /var/log/auth.log; Windows keeps them in Event Viewer (4624 in, 4625 failed).',
        'You can only spot weird once you know what normal looks like.',
        'grep "Failed password" /var/log/auth.log is the analyst\'s flashlight in one line.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        '03:00. Your grep shows 500 "Failed password" SSH attempts in one hour, all from one IP, cycling through usernames like root and admin. This has a name: a brute-force attack — one source guessing passwords over and over.',
        'What you do, in order. First, check whether any attempt succeeded — grep the same IP for "Accepted password". Second, note the IP, the time window, and the accounts tried; screenshot them. Third, escalate to your lead with that evidence — they decide on blocking the IP at the firewall. You observed, evidenced, escalated. You did not improvise.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'Which part of a log line tells you the event\'s exact time?',
          options: ['The result field', 'The timestamp', 'The username'],
          answer: 1,
          why: 'The timestamp comes first in the line and orders the whole story.',
        },
        {
          q: 'On Linux, failed SSH logins are recorded in…',
          options: ['/var/log/auth.log', 'Event Viewer', '/home/priya/notes.txt'],
          answer: 0,
          why: 'Auth events on Linux live in /var/log/auth.log; Event Viewer is the Windows equivalent.',
        },
        {
          q: 'You want only the failed-password lines from a huge auth.log. You use…',
          options: ['A new keyboard', 'Reboot the server', 'grep "Failed password"'],
          answer: 2,
          why: 'grep prints only the matching lines — the analyst\'s flashlight.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Machines narrate their day; the analyst on duty reads the narration.',
        'When, who, what, from where, result — five questions, every line.',
        'Know normal, and weird announces itself.',
      ],
    },
  ],
};
