/* Lesson: TCP, UDP, and common protocols.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'TCP, UDP, and common protocols',
  sections: [
    {
      kind: 'story',
      heading: 'Two ways to deliver a packet',
      body: [
        'Every protocol picks one of two styles: guaranteed delivery, or pure speed. Your apps are split between them right now.',
        'TCP is the careful courier. It confirms every delivery, resends anything lost, and rebuilds everything in order. UDP is the megaphone — it just sends, fast, and never looks back.',
        'Next you will watch TCP\'s famous opening move, and learn why defenders stare at it all day.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you need',
      items: [
        ['TCP', 'Transmission Control Protocol. Reliable delivery: confirmed, ordered, resent when lost.'],
        ['UDP', 'User Datagram Protocol. Fast, connectionless delivery with no confirmations.'],
        ['Three-way handshake', 'The SYN, SYN-ACK, ACK exchange that opens every TCP connection.'],
        ['SYN', 'A "let\'s start talking" message that begins the TCP handshake.'],
        ['ACK', 'An acknowledgment — a short receipt confirming something arrived.'],
        ['Session', 'One ongoing TCP connection, from opening handshake to closing.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'The three-way handshake',
      visual: 'tcp-handshake',
      steps: [
        'Two laptops face each other: a client on the left, a server on the right.',
        'The client wants a page from irctc.co.in on port 443. Nothing moves yet.',
        'The client fires one packet labelled SYN: "I want to talk. Is anyone there?"',
        'The server answers with SYN-ACK: "Yes, I am here, and I want to talk too."',
        'The client returns ACK: "Confirmed. We are connected." Three packets, one open connection.',
        'Now a stream of numbered packets flows both ways, each acknowledged before the next lands.',
        'When the page is done, a FIN ("finished") handshake closes the session cleanly.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Protocols and their ports',
      rows: [
        ['Protocol', 'Port', 'Used for'],
        ['HTTP', '80', 'Plain web traffic — no encryption'],
        ['HTTPS', '443', 'Encrypted web traffic'],
        ['SSH', '22', 'Secure remote terminal login'],
        ['DNS', '53', 'Turning names into IPs'],
        ['SMTP', '25', 'Sending email between servers'],
      ],
    },
    {
      kind: 'analogy',
      text: 'TCP is registered post with a signed receipt. The parcel is tracked, lost pieces are resent, and order is checked at delivery. UDP is a street loudspeaker: everyone nearby hears it at once, and nobody repeats a missed word. Neither is better. Choose the post when the message must arrive whole. Choose the loudspeaker when it must arrive now.',
    },
    {
      kind: 'example',
      body: [
        'A UPI payment rides TCP. If a packet drops mid-payment, TCP resends it — money cannot tolerate "probably arrived".',
        'A Jio video call or a BGMI match rides UDP. A lost frame is old news before any resend could arrive, so the call just moves on. DNS lookups also ride UDP: ask once, get the answer, done.',
        'Rule of thumb: correctness first, pick TCP. Speed over completeness, pick UDP.',
      ],
    },
    {
      kind: 'story',
      heading: 'Why a defender cares',
      body: [
        'Firewalls think in TCP sessions. Every handshake in, every connection out, becomes a log line with a source, a destination, and a port.',
        'Attackers abuse the handshake too. A SYN flood fires thousands of SYNs that never finish, exhausting the server\'s memory for half-open connections.',
        'Read handshakes fluently and you can read half of any firewall log.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'TCP means receipts and order. UDP means speed and no receipts.',
        '80 HTTP, 443 HTTPS, 22 SSH, 53 DNS, 25 SMTP — know them cold.',
        'A firewall sees the world as TCP sessions between IP:port pairs.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'An alert fires at 2 a.m. Server 10.0.2.15 shows 6,000 half-open TCP connections from one source. The server is slow to answer real users.',
        'You recognise it instantly: thousands of SYNs, almost no ACKs — a SYN flood. Modern servers absorb this with SYN cookies, but your incident report starts with the handshake you just watched.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'Which sequence correctly opens a TCP connection?',
          options: ['SYN, then SYN-ACK, then ACK', 'ACK, then SYN, then FIN', 'SYN, then UDP, then ACK'],
          answer: 0,
          why: 'The client proposes with SYN, the server accepts and proposes back with SYN-ACK, the client confirms with ACK.',
        },
        {
          q: 'Why do video calls use UDP instead of TCP?',
          options: ['UDP encrypts video better', 'UDP skips handshakes and resends, so frames stay fresh', 'UDP packets are larger'],
          answer: 1,
          why: 'In live video a late frame is worthless. UDP trades reliability for low delay, so the call keeps moving.',
        },
        {
          q: 'A firewall log is mostly a record of what?',
          options: ['DNS names users typed', 'Wi-Fi passwords in use', 'TCP sessions between IP and port pairs'],
          answer: 2,
          why: 'Firewalls track sessions — source IP:port to destination IP:port. That is why handshake fluency pays off.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'TCP confirms and orders. UDP just sends.',
        'The handshake is SYN, SYN-ACK, ACK — three packets to open a session.',
        'Sessions are what firewalls watch. Read handshakes, read half the log.',
      ],
    },
  ],
};
