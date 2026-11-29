/* Lesson: DNS and DHCP.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'DNS and DHCP',
  sections: [
    {
      kind: 'story',
      heading: 'Nobody types IP addresses',
      body: [
        'You type irctc.co.in and the ticket page loads. You never typed 103.244.102.28 or any other number.',
        'Humans remember names. Machines route packets to numbers. Something must translate the name into an IP, every single time you click.',
        'That translator is DNS. Before any of it, another quiet protocol had to give your laptop an address.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you need',
      items: [
        ['DNS', 'The Domain Name System. Turns names like irctc.co.in into IP addresses.'],
        ['Resolver', 'The DNS helper your device asks first — usually your router, or 8.8.8.8.'],
        ['Root server', 'A server that knows who handles every domain ending, like .com or .in.'],
        ['TLD server', 'A server for one ending, like .com. It points at the domain\'s own server.'],
        ['Authoritative server', 'The server that holds the final, official answer for a specific domain.'],
        ['DHCP', 'The protocol that hands your device an IP address when it joins a network.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'The lookup chain',
      visual: 'dns-lookup',
      steps: [
        'You press Enter on irctc.co.in. Your laptop asks its resolver: "What is the IP for irctc.co.in?"',
        'The resolver reaches upward to a root server and asks: "Who handles .com?"',
        'The root server answers with a pointer: ask the .com TLD server.',
        'The .com server answers with another pointer: ask irctc.co.in\'s own authoritative server.',
        'The authoritative server returns the answer: 103.244.102.28.',
        'The resolver remembers the answer for next time and hands it to your laptop.',
        'Only now does the browser build packets addressed to that IP. Your request races off to the real server.',
      ],
    },
    {
      kind: 'terms',
      heading: 'DNS records',
      items: [
        ['A record', 'Maps a name to an IPv4 address. The most common record.'],
        ['AAAA record', 'Same job as the A record, but for IPv6 addresses.'],
        ['CNAME record', 'An alias. Points one name at another name instead of at an IP.'],
        ['MX record', 'Names the server that receives email for the domain.'],
        ['TTL', 'Time to live. How long a DNS answer may be reused before asking again.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'DNS is your phone\'s contacts app. You tap "Amma" and the phone dials the saved number. You never memorise it. DHCP is the hostel front desk: the moment you check in, it assigns you a room number. One system translates names into numbers. The other gives you your own number when you walk in.',
    },
    {
      kind: 'flow',
      heading: 'How college Wi-Fi gives you an IP',
      steps: [
        'You tap College_WiFi and enter the password. Your laptop is connected but has no address yet.',
        'It broadcasts a DHCPDISCOVER message: "Any DHCP server out there? I need an IP."',
        'The campus DHCP server replies with a DHCPOFFER: an address, say 172.16.4.87.',
        'Your laptop answers with DHCPREQUEST: "I accept. Please confirm that address."',
        'The server sends DHCPACK: the address is yours for a lease — a rental period, often 24 hours.',
        'The same reply carries your gateway (the router out of campus) and your DNS resolver. Now you can really talk.',
      ],
    },
    {
      kind: 'example',
      body: [
        'Join any JioFiber or campus network and this plays out in about two seconds. DHCP assigns your phone something like 192.168.1.34 and quietly tells it which resolver to use.',
        'Many colleges then show a captive portal — the login page demanding your roll number. Order matters. DHCP gives you an address first. The portal checks who you are second. Only then does browsing work.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A ticket comes in: "User cannot open any site. Chrome says the server IP address could not be found." You ping 8.8.8.8 — instant replies. You ping google.com — nothing.',
        'You already know this one. Numbers work, names fail: that is DNS, not the network. Check which resolver the DHCP lease handed out. Or point the machine at 8.8.8.8 and watch the web come back.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'In a DNS lookup, which server tells the resolver where to find .com domains?',
          options: ['The site\'s authoritative server', 'The root server', 'Your laptop itself'],
          answer: 1,
          why: 'The resolver asks a root server first. The root says "ask the .com TLD server", which points to the site\'s own server.',
        },
        {
          q: 'You join college Wi-Fi and receive 172.16.4.87. Which protocol handed it over?',
          options: ['DNS', 'TCP', 'DHCP'],
          answer: 2,
          why: 'DHCP runs its discover, offer, request, acknowledge cycle the moment you join. DNS and TCP only work after you have an address.',
        },
        {
          q: 'A site shows "server not found", but pinging 8.8.8.8 works fine. What is broken?',
          options: ['The physical internet connection', 'Your laptop\'s Wi-Fi adapter', 'DNS — names are not translating'],
          answer: 2,
          why: 'Reachable numbers plus failing names is the classic DNS failure. The path to the internet is fine; the translation step is not.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'DNS turns names into IPs — a phone book for the internet.',
        'The lookup chain: you, resolver, root, TLD, authoritative server.',
        'DHCP is what gave your device its IP the moment you joined the network.',
      ],
    },
  ],
};
