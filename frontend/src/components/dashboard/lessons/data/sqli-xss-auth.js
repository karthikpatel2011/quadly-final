/* Lesson: SQL injection, XSS, broken auth (attacker track). Pure data. */

export default {
  title: 'SQL injection, XSS, broken auth',
  sections: [
    {
      kind: 'story',
      heading: 'Three doors every web app leaves ajar',
      body: [
        'Security core taught you the goals: keep data confidential, intact, available. This lesson covers the three most common ways web apps fail those goals. Injection, XSS, broken authentication — they top every bug list because they share one root cause: a back end trusting data it should not.',
        'You already know where each one lives from the last lesson: injection in the request, XSS in the client, broken auth in the session. Now we open each door carefully — on lab targets only. Trying these on a real site without written permission is a crime under the IT Act.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Names for the failures',
      items: [
        ['Injection', 'User input treated as code — the database or server runs your words as its own.'],
        ['SQL injection (SQLi)', 'Injection aimed at a database through a query. The classic web attack.'],
        ['Parameterised query', 'A query built with placeholders, so user data can never become code. The SQLi fix.'],
        ['XSS (cross-site scripting)', 'JavaScript you planted that runs in someone ELSE\'S browser — not yours.'],
        ['Rate limiting', 'The back end refusing the 500th login attempt in a minute. The brute-force fix.'],
        ['MFA', 'Multi-factor auth — a second proof beyond the password, like a code on your phone.'],
      ],
    },
    {
      kind: 'story',
      heading: 'SQLi in one story: a login form',
      body: [
        'A college portal login. You type a roll number and a password. The back end builds its check by gluing your input into text: SELECT * FROM students WHERE roll = \'input\' AND pass = \'input\'. Notice what happened — your data was pasted straight into the query.',
        'Now imagine typing \' OR 1=1 -- into the password box. The pasted query becomes: WHERE roll = \'admin\' AND pass = \'\' OR 1=1 --. The phrase 1=1 is always true. The -- starts a comment that swallows the rest. The database is now asked a different question: "any row at all" — and the login succeeds with no valid password.',
        'Nothing was hacked in a movie sense. Your input simply stopped being data and became part of the code. That is the whole trick — and the fix is just as simple: parameterised queries keep data and code in separate lanes, always.',
      ],
    },
    {
      kind: 'flow',
      heading: 'How one query breaks',
      steps: [
        'You submit a login form. The browser sends POST /login with your roll number and password.',
        'Old-style back-end code glues both values into one text string: a SQL query with your words inside.',
        'Your password field arrives reading \' OR 1=1 -- — quotes, OR and dashes included.',
        'The pasted query now carries a logic bomb: WHERE pass = \'\' OR 1=1 --.',
        'The database evaluates 1=1, which is always true, and the comment hides the remainder.',
        'The query returns a row it was never meant to return. The login succeeds with no password.',
        'With a parameterised query, step 2 never happens — your input travels as a value, never as query text.',
      ],
    },
    {
      kind: 'example',
      body: [
        'On lab copies of shopping sites, injection shows up wherever input meets the database: the search box, the sort dropdown, the "under ₹500" price filter. A tester probes each one, in a lab, watching for error messages that quote SQL back — a signed confession that input reached a query.',
        'XSS has two faces, one line each. Stored XSS is saved on the server and served to every visitor — a review containing script that runs for everyone who reads it. Reflected XSS lives only in the crafted link that carries it — it runs when that one link is clicked.',
      ],
    },
    {
      kind: 'story',
      heading: 'Broken auth: the boring killer',
      body: [
        'The third door needs no clever syntax. Broken authentication means the login system itself is careless: passwords like "india123", no rate limit so guesses never stop, and sessions that never die — a stolen cookie keeps working for months.',
        'Credential stuffing belongs here too. Attackers replay username-password pairs leaked from OTHER sites, betting that users reused them. It works often enough to be the number one cause of real-world account takeovers.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Three bugs, three one-line fixes',
      rows: [
        ['Bug', 'What it lets an attacker do', 'The one-line defence'],
        ['SQL injection', 'Read or change the database with crafted input', 'Parameterised queries — data never becomes code'],
        ['XSS', 'Run script in other users\' browsers, steal sessions', 'Output encoding — escape data before it renders'],
        ['Broken auth', 'Guess passwords, replay stolen cookies, stay logged in', 'Rate limit logins + MFA + sessions that expire'],
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Injection in one sentence: data treated as code.',
        'SQLi — input pasted into a query. Fix: parameterised queries.',
        'XSS — script running in someone else\'s browser. Fix: output encoding.',
        'Broken auth — weak passwords, no rate limit, immortal sessions. Fix: rate limit + MFA.',
        'Permission rule: these techniques only on lab targets. Real sites need written permission.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A permitted test of a practice shop. The login box accepts \' OR 1=1 -- and hands you an admin page. You stop right there — logged in is proof enough; no data was touched. You screenshot the request in Burp and note the URL.',
        'Your report line is already written: "Login bypass via SQL injection on /login. Fix: parameterised queries." Restrained, documented, reproducible — that is professional testing. Pushing further without authorisation is not.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'The root cause all three bugs share is…',
          options: ['Slow servers', 'Trusting data and behaviour that should be checked', 'Weak Wi-Fi'],
          answer: 1,
          why: 'Every one begins with user-controlled data or behaviour being trusted.',
        },
        {
          q: '\' OR 1=1 -- works inside a query because…',
          options: ['It reboots the database', 'It is encrypted', '1=1 is always true and -- comments out the rest'],
          answer: 2,
          why: 'The condition is always true, and the comment swallows the rest of the original query.',
        },
        {
          q: 'Stored XSS differs from reflected XSS because stored XSS…',
          options: ['Runs only in the attacker\'s browser', 'Is saved on the server and runs for every visitor', 'Cannot steal cookies'],
          answer: 1,
          why: 'Stored is saved and served to all; reflected lives only in the link that carries it.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'One root cause, three headlines: input trusted as code, output trusted as safe, identity trusted as real.',
        'Say the fixes like a mantra: parameterised queries, output encoding, rate limit + MFA.',
        'Lab targets only. The IT Act does not accept "I was practising".',
      ],
    },
  ],
};
