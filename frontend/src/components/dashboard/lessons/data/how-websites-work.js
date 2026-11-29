/* Lesson: How websites work (attacker track). Pure data — ui.jsx renders every kind. */

export default {
  title: 'How websites work',
  sections: [
    {
      kind: 'story',
      heading: 'Two programs pretending to be one place',
      body: [
        'You open a shopping site and a product page appears — images, prices, a Buy Now button. That page is really two programs pretending to be one place. The front end is the code that renders in your browser. The back end is the code and the database sitting on a server, possibly a thousand kilometres away.',
        'Pentesters always start by asking: what am I actually touching? This lesson splits a website into its parts, follows one click end to end, and shows the three places attacks live. The permission rule starts here too: we practise on lab targets, never on real sites without written permission.',
      ],
    },
    {
      kind: 'terms',
      heading: 'The parts of a website',
      items: [
        ['Front end', 'HTML, CSS and JavaScript your browser downloads and renders — everything you see and click.'],
        ['Back end', 'Server-side code (PHP, Python, Node.js…) that receives requests, applies rules, talks to the database.'],
        ['Database', 'The server\'s memory — tables of users, orders, prices. Most attacks are really aiming at it.'],
        ['HTTP request', 'The message your browser sends: a method (GET, POST), a path, headers, sometimes data.'],
        ['HTTP response', 'The server\'s answer: a status code (200, 404, 500) plus the page or data.'],
        ['Session', 'How the server remembers you after login — usually a cookie saying "this is user 4821."'],
      ],
    },
    {
      kind: 'flow',
      heading: 'One click, one full round trip',
      steps: [
        'You click a product. Your browser builds an HTTP request — GET /product/42 — and sends it.',
        'The request reaches the back end. This code decides whether you may see what you asked for.',
        'The back end queries the database: give me product 42, its price, its stock.',
        'The database answers with rows. The back end checks them and assembles a reply.',
        'The server sends an HTTP response — status 200 and the page data.',
        'Your browser renders it: HTML for structure, CSS for looks, JavaScript for behaviour.',
        'Nothing on the page existed in your browser before this cycle. Every page is rebuilt this way.',
      ],
    },
    {
      kind: 'analogy',
      text: 'A website is a restaurant. The dining area is the front end — the menu you are allowed to touch. The waiter is HTTP, carrying orders back and forth. The kitchen is the back end: you never see it, and it decides what you actually get. The storeroom is the database. A customer who storms into the kitchen and shouts orders directly is doing what an attacker does — talking to the back end in a language the dining area was supposed to translate.',
    },
    {
      kind: 'example',
      body: [
        'On a Flipkart-style site, the product card you see is front end. But the stock count arrives from a back end call, and the discount logic runs server-side — because front-end values can be edited by anyone with DevTools open.',
        'College portals work the same way. Your marks live in a database; your browser only ever receives a rendered page. If the back end forgets to ask "may this student see roll number 17?", the pretty page will happily show it.',
      ],
    },
    {
      kind: 'story',
      heading: 'Where attacks live',
      body: [
        'Now the useful part. A website has three surfaces a user touches, and the classic attacks map onto them exactly. The CLIENT: your browser runs whatever JavaScript a page hands it, so a planted script runs in the victim\'s browser. That is XSS.',
        'The REQUEST: everything you send is attacker-editable — parameters, headers, cookies. When the back end pastes your input into a database command, that is injection.',
        'The SESSION: cookies decide who you are. If sessions are predictable, never expire, or can be stolen, that is broken authentication. Three surfaces, three families of attack — the next lessons take them one by one.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Three surfaces, three classic attacks',
      rows: [
        ['Surface', 'The user controls…', 'Classic attack'],
        ['Client (browser)', 'Which scripts run on the page', 'XSS — script in someone else\'s browser'],
        ['Request (HTTP)', 'Every parameter, header, cookie', 'Injection — data treated as code'],
        ['Session (cookies)', 'Whether the cookie is valid and theirs', 'Broken auth — weak logins, immortal sessions'],
      ],
    },
    {
      kind: 'example',
      body: [
        'Your first recon move costs nothing: view-source. Right-click any page and choose View Source, or press Ctrl+U. This is completely legal — the browser already downloaded every byte you are reading.',
        'Read it like a detective. HTML comments admit things ("TODO: remove test login before launch"). Script tags name files and endpoints. API paths reveal how the front end talks to the back end. Note what you find — and never attack from it without a scope that permits it.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Front end renders in your browser; back end and database live on the server.',
        'Every page is a fresh request-response cycle: the browser asks, the server answers.',
        'The database is the server\'s memory — the real prize behind most attacks.',
        'Attacks live in three places: the client (XSS), the request (injection), the session (auth).',
        'View-source is public and legal — read it before you ever send a payload.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'First hour on a permitted lab site. You view source and note three API paths the JavaScript calls. You open DevTools and see a session cookie that never changes between logins. You have touched nothing and sent no payloads — and you already hold two leads.',
        'That is how pentests actually start: reading, noting, thinking. The exploits come later, and only inside the agreed scope.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'Where does the front end actually run?',
          options: ['On the web server', 'In your browser', 'Inside the database'],
          answer: 1,
          why: 'HTML, CSS and JS are downloaded and rendered by your browser. The server only sends bytes.',
        },
        {
          q: 'SQL injection attacks live in the…',
          options: ['Session', 'Client-side JavaScript only', 'Request — user input reaching a query'],
          answer: 2,
          why: 'Injection happens when back-end code pastes your request data into a database command.',
        },
        {
          q: 'Why is view-source a safe first move?',
          options: ['It hides your IP address', 'You are only reading what the browser already downloaded', 'It automatically finds bugs for you'],
          answer: 1,
          why: 'You read data already sent to you. Recon without touching the server.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'A website = front end (your browser) + back end (server) + database (its memory).',
        'Everything a user sends can be edited — the back end must never trust it.',
        'Three attack homes: client → XSS, request → injection, session → broken auth.',
        'Permission rule: read what is yours to read; test only lab targets and permitted scopes.',
      ],
    },
  ],
};
