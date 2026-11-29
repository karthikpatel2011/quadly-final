/* Lesson: IP addresses and ports.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'IP addresses and ports',
  sections: [
    {
      kind: 'story',
      heading: 'One machine, many doors',
      body: [
        'You already know packets hop between machines, and every machine has an IP address. One question is still open: one machine, many jobs — how does it sort them?',
        'A single server can run a website, accept remote logins, and answer DNS lookups at the same time. Every arriving packet must reach the right program, not just the right machine.',
        'The answer is the port. The IP finds the building. The port finds the exact door inside it.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you need',
      items: [
        ['IP address', 'A number that identifies one machine on a network, like 142.250.183.14.'],
        ['Port', 'A numbered door on a machine where one service listens. Ports run from 0 to 65535.'],
        ['Socket', 'The full address, IP plus port, written like 142.250.183.14:443.'],
        ['Well-known ports', 'Ports 0 to 1023, reserved for standard services such as web and mail.'],
        ['Private IP', 'An address inside a local network, like 192.168.1.57. The internet cannot reach it directly.'],
        ['Public IP', 'The address your whole network shows to the internet. Your router holds it.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Watch a packet find its door',
      visual: 'ports-map',
      steps: [
        'The scene opens on a dark city block. One tall building glows, standing in for a single server.',
        'A sign on its roof shows one street address. That is the building\'s IP address.',
        'Along the front wall hang five glowing doors, numbered 22, 25, 53, 80, and 443.',
        'A packet streaks in from the left. Its label reads 142.250.183.14:443.',
        'It banks toward the matching door and slips through 443. The HTTPS service inside picks it up.',
        'A second packet arrives marked 142.250.183.14:53. This one takes door 53 instead.',
        'Same building, same IP — but different doors hand work to different services.',
      ],
    },
    {
      kind: 'analogy',
      text: 'A hostel has one street address and hundreds of numbered rooms. A courier who knows only the address dumps every parcel in a heap at the gate. A courier who knows room 304 delivers straight to you. The IP is the street address. The port is the room number. Write them together — 142.250.183.14:443 — and you have one complete delivery address.',
    },
    {
      kind: 'compare',
      heading: 'Five doors every hacker knows',
      rows: [
        ['Port', 'Service', 'What it does'],
        ['80', 'HTTP', 'Serves plain, unencrypted web pages'],
        ['443', 'HTTPS', 'Serves encrypted web — most sites today'],
        ['22', 'SSH', 'Remote terminal login to another machine'],
        ['53', 'DNS', 'Turns domain names into IP addresses'],
        ['25', 'SMTP', 'Sends email between mail servers'],
      ],
    },
    {
      kind: 'example',
      body: [
        'Connect to college Wi-Fi and check your IP. You will see something like 192.168.10.23 — a private IP that only means something inside campus.',
        'Now search "what is my IP" in a browser. You get a different number: your college\'s public IP, shared by thousands of students at once. A Jio hotspot works the same way; every phone hides behind one public address.',
        'Private ranges are 192.168.x.x, 10.x.x.x, and 172.16.x.x to 172.31.x.x. Every network on Earth reuses them. They never collide, because they never leave their own network.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A ticket lands on your queue: "Full port scan of 10.20.4.11 complete. Open ports: 22, 80, 443." The scanner simply knocked on all 65,535 doors and wrote down which ones answered.',
        'Your job is to judge each open door. Port 443 on the web server: expected. Port 22 on a student laptop that never accepts SSH: a finding. Every open port is attack surface — one more way in for an attacker.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'The IP finds the machine. The port finds the service on it.',
        'Read addresses as IP:port — 8.8.8.8:53 is DNS on Google\'s resolver.',
        'Memorise the big five: 80 HTTP, 443 HTTPS, 22 SSH, 53 DNS, 25 SMTP.',
        'Your device holds a private IP like 192.168.x.x. The router holds the public one.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A packet arrives at 142.250.183.14, port 53. Which service takes it?',
          options: ['The DNS service', 'The HTTPS web service', 'The SSH login service'],
          answer: 0,
          why: 'Port 53 is reserved for DNS. The port number routes the packet to the right program inside the machine.',
        },
        {
          q: 'Your laptop on college Wi-Fi shows 192.168.10.23. What kind of address is that?',
          options: ['A public IP the whole internet can reach', 'A DNS server address', 'A private IP, valid only inside campus'],
          answer: 2,
          why: '192.168.x.x is a private range. It works only locally; the router translates it to the public IP for internet trips.',
        },
        {
          q: 'Why does a port scan worry a defender?',
          options: ['It changes the server\'s IP address', 'It crashes services by sending bad packets', 'It lists open doors, and every open port is attack surface'],
          answer: 2,
          why: 'A scanner knocks on every door and records who answers. The resulting list shows exactly what an attacker could target.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'An IP identifies the machine. A port identifies the door on it.',
        'Know the big five: 80 HTTP, 443 HTTPS, 22 SSH, 53 DNS, 25 SMTP.',
        'Private IPs stay inside; one public IP faces the internet.',
      ],
    },
  ],
};
