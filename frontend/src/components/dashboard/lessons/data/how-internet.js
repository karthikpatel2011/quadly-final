/* Lesson: How the internet works (step 6) — the reference lesson.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'How the internet works',
  sections: [
    {
      kind: 'story',
      heading: 'One second, forty hands',
      body: [
        'You type google.com and press Enter. Half a second later the page is on your screen. In that half second, your request crossed your Wi-Fi, your router, your internet provider, a few undersea cables, and a computer in a datacentre — and the answer made the whole trip back.',
        'Nothing about that is magic. Every part of the trip has a name, a job, and an address. This lesson walks the trip once, slowly. By the end, "the internet" stops being a cloud icon and becomes a route you can trace.',
      ],
    },
    {
      kind: 'flow',
      heading: 'What actually happens when you hit Enter',
      visual: 'packet-journey',
      steps: [
        'Your laptop writes your request as a packet — a small envelope with the destination address on it.',
        'The packet hops to your router, the box that runs your Wi-Fi. It reads the address and forwards you onward.',
        'Your router hands the packet to your ISP (Jio, Airtel, ACT…) — the company that connects your street to the world.',
        'The packet crosses the internet — a network of networks — hopping router to router until it reaches the server that holds Google\'s page.',
        'The server reads the request, finds the page, breaks it into packets of its own, and sends them all back the same way.',
        'Your laptop reassembles the pieces — text, images, CSS — and the page appears.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['Packet', 'A small chunk of data with an address on it. Big things (a video, a page) travel as many packets.'],
        ['IP address', 'The address of a machine on the internet — like 142.250.183.14. Every device online has one.'],
        ['Router', 'The box that reads packet addresses and forwards each one one hop closer to its destination.'],
        ['ISP', 'Internet Service Provider — the company you pay for internet. Your doorway onto the network.'],
        ['Server', 'A computer that waits for requests and sends answers back. Websites live on servers.'],
        ['Client', 'The asking side — your browser is a client. Every request has a client and a server.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'The internet is a postal system for envelopes that arrive in milliseconds. A packet is an envelope: the IP address is the postal address written on it, routers are the sorting offices that read the address and push it along, and a big page is a book shipped as many envelopes — the receiver puts the pages back in order.',
    },
    {
      kind: 'example',
      body: [
        'Open aMarksheet portal at midnight and the page loads from a server in Mumbai while you sit in Nagpur. Your packet left your Jio connection, hopped through a few routers, crossed into the datacentre, and came back — twice the distance of a Mumbai–Nagpur train trip, in less time than a blink.',
        'When the internet "slows down", it almost always means one of these hops is congested or broken — the envelopes still move, just slower or by a longer route.',
      ],
    },
    {
      kind: 'story',
      heading: 'Who talks first?',
      body: [
        'On the internet one side always asks and one side answers. Your browser is the client — it asks. The machine holding the page is the server — it answers. This client-asks, server-answers pattern is behind everything you\'ll ever build or defend: websites, apps, APIs, attacks.',
        'Security lives on this road too. Every attack you\'ll study later — scanning, phishing, injection — is someone sending packets the server never asked for. Learn the normal trip first and the strange ones will stand out.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'The internet moves packets — small addressed envelopes — not whole files.',
        'Every machine online has an IP address; routers read addresses and forward.',
        'Client asks, server answers. Every request travels the full road and back.',
        'Your ISP is your doorway; the "cloud" is other people\'s servers.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'Your first SOC ticket: a user says "the internet is down" but their colleague on the same Wi-Fi is working fine. You now know the road: Wi-Fi → router → ISP → destination. One user down means their hop is broken; the whole floor down means the router or ISP. You already know where to look first.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A page of 4 MB travels over the internet as…',
          options: ['One big packet', 'Many small packets reassembled at the end', 'A continuous stream of electrons'],
          answer: 1,
          why: 'Everything is broken into packets, addressed, routed, and put back in order on arrival.',
        },
        {
          q: 'Which device reads an address and forwards a packet one hop closer?',
          options: ['Your monitor', 'A router', 'The keyboard'],
          answer: 1,
          why: 'Routers are the sorting offices of the internet — read address, forward, repeat.',
        },
        {
          q: 'When you open a website, your browser is the…',
          options: ['Server', 'Client — it asks', 'ISP'],
          answer: 1,
          why: 'The browser asks (client), the machine holding the page answers (server).',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Packets + addresses + routers = the internet.',
        'Client asks, server answers — memorise the road: you → router → ISP → internet → server.',
        'Security is the study of packets that travel this road for the wrong reasons.',
      ],
    },
  ],
};
