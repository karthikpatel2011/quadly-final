/* Lesson: Recon and enumeration (attacker track). Pure data. */

export default {
  title: 'Recon and enumeration',
  sections: [
    {
      kind: 'story',
      heading: 'Map before you touch',
      body: [
        'No careful attacker kicks the front door first. They walk past, note the cameras, count the exits, see which windows face the street. Digital attackers do the same — and so must you. Before a single payload, recon builds a map of the target.',
        'There is a hard line inside recon itself. Passive recon asks public sources about the target, so nobody notices you asking. Active recon asks the target directly — packets hit their servers. Passive is always safe to do. Active needs the permission you hold in writing.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Recon vocabulary',
      items: [
        ['Recon (reconnaissance)', 'The mapping phase — learning a target\'s surface before touching it.'],
        ['Passive recon', 'Gathering public information without sending anything to the target. Untraceable, always legal.'],
        ['Active recon', 'Probing the target directly — scans, requests, pings. Needs written permission.'],
        ['Enumeration', 'Listing what is there: subdomains, open ports, directories, technologies.'],
        ['Subdomain', 'A name under the main domain — shop.example.com, mail.example.com. Each one is a door.'],
        ['Scope', 'The written list of what you may test. Everything outside it is off-limits.'],
      ],
    },
    {
      kind: 'compare',
      heading: 'Passive vs active recon',
      rows: [
        ['Question', 'Passive recon', 'Active recon'],
        ['Does traffic reach the target?', 'No — you ask third parties', 'Yes — scans and requests hit it'],
        ['Where answers come from', 'DNS records, job posts, search engines', 'Port scans, directory busting, banners'],
        ['Permission needed', 'None', 'Always — inside a signed scope'],
      ],
    },
    {
      kind: 'story',
      heading: 'What public sources confess',
      body: [
        'Passive recon reads what the target published about itself. Job posts are gold: "we run Nginx on Ubuntu with a Node.js API and PostgreSQL" is a tech stack handed over for free. DNS records list mail servers and subdomains. Old PDFs, archived pages, conference slides — all searchable.',
        'Tools, by name. theHarvester pulls emails and subdomains from public sources. DNSenum reads DNS records and guesses more subdomains. Later, with permission in hand, directory busters — dirb, gobuster, ffuf — ask the live site which paths exist.',
      ],
    },
    {
      kind: 'example',
      body: [
        'Two honest signs worth checking on any permitted target. robots.txt tells search engines which paths to skip — so Disallow: /admin is a free announcement that an admin panel exists. And /admin itself often answers even when no menu links to it.',
        'A college portal example: robots.txt reveals /admin, and a forgotten subdomain still runs the 2019 exam-result site on old software. Old and forgotten is where bugs live. Note it, report it — do not poke it if your scope does not cover it.',
      ],
    },
    {
      kind: 'flow',
      heading: 'Your first hour on a permitted test',
      steps: [
        'Read the scope twice: which domains, which IPs, what is explicitly banned. When in doubt, ask — never assume.',
        'Start passive: theHarvester for emails and subdomains, DNSenum for records, search engines for documents and job posts.',
        'Note the technologies each source reveals — server headers, frameworks, CMS names — and their version numbers.',
        'Permission confirmed, go active: Nmap the in-scope IPs to list open ports and services.',
        'Point a directory buster (gobuster or ffuf) at the web ports to list hidden paths and panels.',
        'Check robots.txt and obvious admin paths on each host. Note every one that answers.',
        'Write everything down as you go — a recon note is half the final report already.',
      ],
    },
    {
      kind: 'analogy',
      text: 'Buying a used bike. Passive recon is reading the classified ad, checking that model\'s common faults online, asking owners in a forum. Active recon is kicking the tyres and checking the engine number — perfectly fine when the seller invited you, harassment when they did not. Same actions, different permission. That is the entire ethics of recon in one paragraph.',
    },
    {
      kind: 'scenario',
      body: [
        'A startup authorises a test of their practice site: staging.acme-shop.in, that domain and only that one, in writing. Minute 10: theHarvester returns three employee emails and a forgotten subdomain, old-staging.acme-shop.in. Minute 25: DNSenum lists an A record for it.',
        'The scope says "including all subdomains", so minute 40 is Nmap on the old staging box: ports 22, 80 and 443 open. Minute 55: gobuster finds /phpmyadmin living there. You have exploited nothing — and you already carry four report findings. That is a productive first hour.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Map before you touch — recon is thinking time, not attack time.',
        'Passive = third parties answer, untraceable. Active = the target itself, needs written permission.',
        'Enumeration lists what exists: subdomains, ports, directories, technologies, versions.',
        'Job posts and DNS records describe a stack better than the company\'s marketing site.',
        'robots.txt and /admin are honest signs — read the signs; enter only inside your scope.',
        'Tools for your belt: theHarvester, DNSenum, a directory buster (gobuster, ffuf, dirb).',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'Reading a target\'s DNS records from a public resolver is…',
          options: ['Active recon — needs permission', 'Passive recon — a third party answers you', 'Illegal everywhere in India'],
          answer: 1,
          why: 'You asked a public resolver, not the target. Nothing touched their servers.',
        },
        {
          q: 'Which is an "honest sign" of hidden content?',
          options: ['A slow page load', 'robots.txt Disallow lines', 'A 500 error page'],
          answer: 1,
          why: 'robots.txt literally lists the paths its owner prefers search engines not to index.',
        },
        {
          q: 'A job post says the company runs PostgreSQL 9.6. That is…',
          options: ['A version with known bugs — passive recon gold', 'Useless trivia', 'A reason to attack their database now'],
          answer: 0,
          why: 'Public self-disclosure of versions is passive recon. The version feeds later CVE matching — with permission only.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Recon is 80% of a pentest done quietly before the 20% done loudly.',
        'The scope document is the border of your world. Outside it, nothing.',
        'Enumeration answers "what exists"; exploitation answers "does it fall". Never skip the first.',
      ],
    },
  ],
};
