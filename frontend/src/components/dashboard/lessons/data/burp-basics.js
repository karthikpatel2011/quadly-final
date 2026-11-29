/* Lesson: Burp Suite basics.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Burp Suite basics',
  sections: [
    {
      kind: 'story',
      heading: 'The browser is not the boundary',
      body: [
        'Your browser shows a polished page. Buttons, forms, prices — all neat.',
        'But the web app never sees your browser. It only sees requests: plain text messages sent over HTTP.',
        'So whatever the browser shows you, what actually gets sent can be different. You can change it.',
        'Burp Suite is the tool that makes this visible. It is a proxy — a middleman between your browser and the web app.',
        'Every request passes through it. You can read it, pause it, edit it, and only then let it leave.',
        'One changed field in one request can unlock what the interface never allowed. The browser is not the boundary. The request is.',
      ],
    },
    {
      kind: 'terms',
      heading: 'A middleman and three tools',
      items: [
        ['Proxy', 'A middleman program that receives your browser\'s requests and forwards them to the server.'],
        ['Intercept', 'The Burp tool that pauses requests and responses in flight, so you can read and edit them.'],
        ['Repeater', 'The Burp tool that replays one saved request with any edits, as many times as you like.'],
        ['HTTP history', 'The log of every request your browser made through Burp, including ones you never paused.'],
        ['Request', 'The message the browser sends: method, path, headers, cookies, and often form data.'],
        ['Response', 'What the server sends back: a status code, headers, and the page or data.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'Imagine mailing a form, but a trusted clerk intercepts the envelope at the post box. The clerk opens it, reads every line, rewrites any answer, seals it, and posts it. The office processes whatever the envelope now says — it never sees the original. Burp is that clerk. The server judges the envelope it receives, not the intention that wrote it.',
    },
    {
      kind: 'example',
      body: [
        'Why does one editable request change everything? Three shapes the same trick takes.',
        'A form shows "role: student" as a fixed dropdown. On the wire it is plain text: role=student. Editable.',
        'A page hides a field in the HTML — price=100. Hidden from the eye, visible to Burp. Editable too.',
        'A coupon box refuses "EXPIRED10" because the front end blocks it. The server only knows what the request carries.',
        'Good servers re-check everything themselves. Weak ones trust the request — and finding that is exactly the job.',
        'Burp also shows cookies, headers, and API calls the page never rendered. The wire is where the app really lives.',
      ],
    },
    {
      kind: 'flow',
      heading: 'One guided walk',
      steps: [
        'Set up on a lab app only. Start Burp, then point your browser\'s proxy at 127.0.0.1:8080.',
        'Install Burp\'s certificate too, so HTTPS pages keep working instead of throwing warnings.',
        'Open the Intercept tab and turn interception on. Every request now stops at Burp before leaving your machine.',
        'Log in to the lab app with a test account. The login request freezes inside Burp.',
        'Read it: POST /login, and in the body two fields — username=testuser, password=testpass.',
        'Change one field — say username=admin — and click Forward. The edited request, not the original, reaches the server.',
        'Watch the response, in Burp and in the browser. The server judged the edited request, not the one you typed.',
        'Right-click the request and choose "Send to Repeater". Now you can edit and replay it freely — and HTTP history keeps every step.',
      ],
    },
    {
      kind: 'compare',
      heading: 'What the browser shows vs what went on the wire',
      rows: [
        ['Question', 'The browser shows you', 'What actually went on the wire'],
        ['The form', 'A tidy dropdown with 3 options', 'Plain text like role=student — freely editable'],
        ['The validation', '"This field is required" blocking you', 'The server only knows what the request carried'],
        ['The price', 'Rs. 1,000 painted on the checkout page', 'Whatever numbers the request and response carried'],
        ['The page', 'A rendered, styled screen', 'Headers, cookies, and fields in plain sight'],
      ],
    },
    {
      kind: 'scenario',
      body: [
        'Your first lab session. You turn Intercept on and every site stops loading. Nothing is broken — requests are just frozen at Burp.',
        'Habit one: browse with Intercept off. Turn it on only to catch one specific request.',
        'Habit two: if a page hangs, check the Intercept tab first. A paused request is the usual suspect.',
        'Habit three: with Intercept off, Burp still records everything in HTTP history. You can study any request after the fact.',
        'So the rhythm is simple. Browse freely, catch the one request you care about, then Send to Repeater and experiment.',
      ],
    },
    {
      kind: 'story',
      heading: 'The legal line',
      body: [
        'Burp on the wrong target is a crime. In India, the IT Act, 2000 covers unauthorised access to computer resources.',
        'Test only what you may test: your own app, a lab machine, or a target with written permission.',
        'Use legal practice grounds: OWASP Juice Shop, DVWA, and the PortSwigger Web Security Academy.',
        'Never point Burp at a college portal, a bank, or any real service "just to learn". Real requests, real servers, real consequences.',
        'The skill is legal. The target decides the lawfulness.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Burp is a proxy: your browser talks to Burp, Burp talks to the server.',
        'The browser is not the boundary — the request is.',
        'Intercept pauses and edits; Repeater replays; HTTP history remembers everything.',
        'The server judges the request it receives, not the page you saw.',
        'Test only your own apps, labs, or written-permission targets.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'What exactly does Burp sit between?',
          options: [
            'The server and its database',
            'Your browser and the web application',
            'The Wi-Fi router and the internet',
          ],
          answer: 1,
          why: 'Burp is a local proxy at 127.0.0.1:8080. The browser sends requests to Burp, and Burp forwards them to the web app.',
        },
        {
          q: 'You edit a field in Intercept and click Forward. What reaches the server?',
          options: [
            'The original request from the browser',
            'A screenshot of the page',
            'The edited request — the server sees your changed field',
          ],
          answer: 2,
          why: 'Forward releases exactly what is in the editor at that moment. Whatever the request says when you click is what the server receives.',
        },
        {
          q: 'Which target is a legal place to practise with Burp?',
          options: [
            'OWASP Juice Shop or the PortSwigger Web Security Academy',
            'A public shopping site, using a test account',
            'Your college portal, as long as you change nothing',
          ],
          answer: 0,
          why: 'Juice Shop and the Academy are built for hacking practice. Everything else needs the owner\'s explicit permission.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'The server only knows what the request said. Everything the browser showed you was a suggestion, not a rule.',
      ],
    },
  ],
};
