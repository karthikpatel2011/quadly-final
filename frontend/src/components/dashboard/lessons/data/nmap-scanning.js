/* Lesson: Nmap and scanning.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Nmap and scanning',
  sections: [
    {
      kind: 'story',
      heading: 'Knocking on doors',
      body: [
        'Before any attack — or any defence — comes one question: what is even out there?',
        'Scanning answers it. Scanning means contacting machines to map which exist, which doors are open, and what answers behind each door.',
        'A "door" is a port: a numbered doorway on a machine where one service listens.',
        'Nmap is the standard scanner. It is free, open source, and installed on nearly every security machine on earth.',
        'Think of scanning as knocking on doors to hear who answers. Polite, fast, and surprisingly revealing.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words on the map',
      items: [
        ['Host', 'Any machine with an IP address — a laptop, server, router, or camera on a network.'],
        ['Port', 'A numbered doorway (0–65535) where one service listens, like 443 for HTTPS.'],
        ['Open port', 'A doorway where a service answers — something is accepting connections right there.'],
        ['Closed port', 'A doorway with nothing behind it — the machine itself replies "no one here".'],
        ['Filtered port', 'A doorway hidden by a firewall — you get silence, not even a "no".'],
        ['Service version', 'The exact software name and version on a port, like OpenSSH 8.2p1 — what attackers hunt for.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'Walk past a street of hostels at night. Windows lit are open ports — something lives there and answers. Dark windows are closed ports — the room exists, nobody answers. Boarded windows are filtered ports — a guard (the firewall) stops you before you even reach the room. A lit window with a name board — "Mess Office, est. 2015" — is a service version, and old name boards tell you which buildings were never renovated.',
    },
    {
      kind: 'flow',
      heading: 'Nmap in three lines',
      steps: [
        'Line one: nmap <target>. Plain Nmap checks the 1000 most common ports and prints what it finds.',
        'Line two: nmap -sV <target>. The -sV flag asks each open service what it is, and returns the exact version.',
        'Line three: nmap -p- <target>. The -p- flag sweeps all 65535 ports, because attackers do not only use common ones.',
        'Combine them for a real first scan: nmap -sV -p- <target>. Slower, but complete.',
        'Read the output as a table: one line per port, its state, the service name, and the version.',
        'That table is the target\'s map. Every line is a door. Defend the doors that are yours. Knock only where you are allowed.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Open, closed, filtered',
      rows: [
        ['State', 'When you knock', 'What it tells you'],
        ['Open', 'A service answers you', 'Something is listening — a possible entrance'],
        ['Closed', 'The machine itself says "no one here"', 'The host is alive, but this door is unused'],
        ['Filtered', 'Silence — the packet never came back', 'A firewall is hiding the door, or the host is unreachable'],
      ],
    },
    {
      kind: 'example',
      body: [
        'A real scan result looks like this (shortened):',
        '"22/tcp    open   ssh        OpenSSH 8.2p1 Ubuntu"',
        '"80/tcp    open   http       Apache httpd 2.4.41"',
        '"443/tcp   open   ssl/https  Apache 2.4.41"',
        '"3306/tcp  filtered mysql"',
        'Read it line by line. Port 22 is open, running SSH, version 8.2p1, on an Ubuntu machine.',
        'Port 3306 is MySQL — a database. It is filtered, so a firewall is hiding it. Good habit by the owner.',
        'Every version number is a question: does OpenSSH 8.2p1 have known holes? A defender checks first. An attacker checks too.',
      ],
    },
    {
      kind: 'story',
      heading: 'Defenders scan first',
      body: [
        'Here is the twist: the best person to scan your network is you.',
        'Every open door you find is a door an attacker could find. Every old version is a known exploit waiting.',
        'Defenders scan their own machines first, to close doors before anyone knocks.',
        'This is mapping your attack surface — the full list of doors visible from outside.',
        'Teams run these scans on a schedule. The surface shrinks, and attackers walk away with nothing.',
      ],
    },
    {
      kind: 'story',
      heading: 'The legal line',
      body: [
        'Scanning without permission is not a grey area. In India it can violate the IT Act, 2000 — unauthorised access to computer resources.',
        'The rule: scan only what you own, run, or are allowed to in writing.',
        'scanme.nmap.org exists exactly for this — public written permission to scan one machine for practice.',
        'Practise on lab machines, your own virtual machines, and legal ranges. Never on a college server, an ISP network, or "just to see".',
        'Scanning is knocking on doors. Permission is what separates an auditor from an intruder.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A senior hands you an IP: "This is our lab box, here is the written permission. Tell me what is exposed."',
        'Command one: nmap <ip>. The quick look — common ports and service names, in under a minute.',
        'Command two: nmap -sV <ip>. Ask the services what they really are. Now you have versions.',
        'Command three: nmap -sV -p- <ip>. Sweep all 65535 ports so a service hiding on 8123 cannot escape you.',
        'Then report like an auditor: which ports are open, which versions answer, what looks risky.',
        'You attacked nothing. You made a map — and the map is the deliverable.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Scanning maps hosts, ports, and services before anyone touches anything.',
        'Open = a service answers. Closed = nothing there. Filtered = a firewall hides it.',
        'nmap <target> for a quick look, -sV for versions, -p- for all 65535 ports.',
        'Defenders scan first — your open doors are an attacker\'s shopping list.',
        'No permission, no scan. In India that is the IT Act, 2000.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A port shows "filtered". What does that tell you?',
          options: [
            'A service is running and will answer',
            'The port does not exist on that machine',
            'You got silence — a firewall is blocking or hiding it',
          ],
          answer: 2,
          why: 'Filtered means no answer came back — a firewall dropped the packet or the host is unreachable. Closed at least gets an explicit "no one here".',
        },
        {
          q: 'Which command asks every open service for its exact version?',
          options: [
            'nmap -p- <target>',
            'nmap -sV <target>',
            'nmap <target>',
          ],
          answer: 1,
          why: '-sV is version detection: Nmap interrogates each open service and reports its name and version.',
        },
        {
          q: 'You find an open port on a college Wi-Fi device. When may you scan it?',
          options: [
            'Only with the network owner\'s explicit permission',
            'Any time — scanning is read-only',
            'Only during exam season',
          ],
          answer: 0,
          why: 'Read-only still counts as unauthorised access under the IT Act. Written permission is the only green light.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'A scan result is four facts per line: port, state, service, version. Learn to read the table, not fear it.',
      ],
    },
  ],
};
