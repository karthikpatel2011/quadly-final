/* Lesson: Wireshark lab.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Wireshark lab',
  sections: [
    {
      kind: 'story',
      heading: 'Open the wire',
      body: [
        'Everything so far was theory. This lesson is a lab: you will look at real packets leaving your own laptop.',
        'Wireshark is a packet sniffer. It copies every packet crossing a connection you choose and lays them out, one row each, live. Each row is one envelope: who sent it, where it is going, which protocol, and what it says.',
        'One rule before we start. Capturing traffic you may not see is a crime under India\'s IT Act. Capture only your own network, or one you have written permission to test.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you need',
      items: [
        ['Wireshark', 'A free, open-source packet sniffer for Windows, macOS, and Linux.'],
        ['Packet sniffer', 'Software that copies every packet passing a network point.'],
        ['Interface', 'A connection Wireshark can listen on, such as your Wi-Fi or Ethernet.'],
        ['Capture', 'A live recording of packets. Saved capture files end in .pcap.'],
        ['Display filter', 'A text box where text like dns shows only matching packets.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'Your first capture',
      steps: [
        'Install Wireshark from wireshark.org and open it. The start screen lists interfaces; your Wi-Fi shows live activity spikes.',
        'Double-click your Wi-Fi interface. The capture begins and rows start scrolling immediately.',
        'Leave it running. In your browser, visit any website you like for a few seconds.',
        'Return to Wireshark and press the red stop square. Hundreds of packets now sit in the list.',
        'Click the filter bar, type dns, and press Enter. Only DNS packets remain visible.',
        'Find a row whose Info reads "Standard query ... A" for a site you actually visited. That is your machine asking for that site\'s IP.',
        'The row just below it is the answer — the resolver\'s reply carrying the IP.',
        'You just watched the DNS lookup chain from the last lesson, live on your own machine.',
      ],
    },
    {
      kind: 'compare',
      heading: 'How to read one captured row',
      rows: [
        ['Column', 'Our row shows', 'What it tells you'],
        ['No.', '1042', 'Packet number within this capture'],
        ['Time', '12.034', 'Seconds since the capture started'],
        ['Source', '192.168.1.57', 'Who sent it — your laptop'],
        ['Destination', '8.8.8.8', 'Who receives it — the resolver'],
        ['Protocol', 'DNS', 'Which conversation this packet belongs to'],
        ['Info', 'Standard query 0x3f2a A irctc.co.in', 'The actual question being asked'],
      ],
    },
    {
      kind: 'example',
      body: [
        'Read row 1042 as one sentence. Twelve seconds in, laptop 192.168.1.57 asked Google\'s resolver 8.8.8.8 for the address of irctc.co.in.',
        'Change the filter to tcp and hunt for SYN. You will find the three-way handshake from the previous lesson. Most web traffic today is HTTPS, so try tls too. The content is encrypted, but sources, destinations, and timing still tell a story.',
        'One habit from day one: capture short, filter early, and read the conversation around each packet.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Only capture networks you own or have written permission to test.',
        'Read each row left to right: who sent it, who receives it, which protocol, what was said.',
        'Filters like dns, http, and tcp turn a flood of packets into one readable conversation.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A senior analyst keeps Wireshark open all day. When a report says "unknown traffic from this laptop", the first move is always the same. A short capture with a tight filter.',
        'The permission rule applies at work too. Analysts capture on company networks because the company authorises them. Get it in writing, every single time.',
        'Your capture notes then become the evidence: timestamps, IPs, and the exact packets behind the alert.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A row shows Protocol DNS, Info "Standard query A paytm.com". What just happened?',
          options: ['paytm.com sent you a web page', 'A firewall blocked paytm.com', 'Your machine asked for paytm.com\'s IP'],
          answer: 2,
          why: 'A standard query is a DNS question leaving your machine, asking for the IP behind the name.',
        },
        {
          q: 'You want to see only DNS packets in a live capture. What goes in the filter bar?',
          options: ['dns', 'protocol equals dns', 'show dns only'],
          answer: 0,
          why: 'Display filters are short plain text. Typing dns and pressing Enter hides everything else.',
        },
        {
          q: 'Your hostel Wi-Fi is shared by 300 students. May you capture their traffic?',
          options: ['Yes, it is the same network', 'Yes, if you do not save the file', 'No — capture only networks you own or have permission to test'],
          answer: 2,
          why: 'Capturing other people\'s traffic without authorisation is illegal. Saving or not saving the file changes nothing.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Wireshark lays every envelope on your wire out, one row per packet.',
        'Filters turn a packet flood into one readable conversation.',
        'Permission first: capture only what you own or are authorised to test.',
      ],
    },
  ],
};
