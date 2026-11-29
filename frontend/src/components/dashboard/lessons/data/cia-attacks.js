/* Lesson: CIA triad and common attacks.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'The CIA triad and common attacks',
  sections: [
    {
      kind: 'story',
      heading: 'Every incident is a broken promise',
      body: [
        'Security news is overwhelming: leaks, outages, ransomware, scams. Here is the good news — every incident you will ever read about breaks one of only three promises.',
        'Those promises are Confidentiality, Integrity, and Availability — the CIA triad. Not the spy agency; the three letters the entire security field is organised around.',
        'A promise to keep secrets. A promise to keep data honest. A promise to keep systems up. Learn to ask "which letter broke?" and any incident becomes readable in seconds.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Three promises, named',
      items: [
        ['Confidentiality', 'Only the right eyes see the data. Everyone else sees nothing.'],
        ['Integrity', 'Nothing changed — the data is exactly what it should be, unedited.'],
        ['Availability', 'The system is up and working when the people who need it come calling.'],
        ['CIA triad', 'The three letters together — the lens you read every incident through.'],
        ['Breach', 'An incident where confidentiality broke: outsiders saw data they never should.'],
        ['Incident', 'Any event that breaks — or nearly breaks — one of the three promises.'],
      ],
    },
    {
      kind: 'story',
      heading: 'Read any incident in three letters',
      body: [
        'Confidentiality broke when someone saw what they should not: a customer database copied, a private chat screenshot leaked, exam papers circulating before the exam.',
        'Integrity broke when data was changed: a mark edited, a bank amount altered, a software update swapped for a malicious one. The data exists, but it lies.',
        'Availability broke when the system would not answer: a site down on result day, UPI timing out, ransomware locking every file until a ransom is paid.',
        'One incident can break several letters at once. The triad is not a checklist you fill once — it is the first question you ask, every single time.',
      ],
    },
    {
      kind: 'flow',
      heading: 'One phishing email can break all three letters',
      steps: [
        'A staff member opens a phishing email — a fake message dressed up as a real one — and types her password into a fake login page.',
        'Attackers log in with her password and start reading. Confidentiality is already leaking.',
        'They open salary files they were never meant to see. That is confidentiality broken.',
        'They quietly edit a few records. Now the data lies. That is integrity broken.',
        'IT notices the intruder and shuts the whole system down to stop them. That is availability broken.',
        'One careless click, three broken promises. This is why security teams treat phishing so seriously.',
      ],
    },
    {
      kind: 'example',
      heading: 'Three real events, three letters',
      body: [
        'A data leak — say a company leaves a database open and crores of Aadhaar-linked records get copied — is confidentiality broken. The data was fine; too many eyes saw it.',
        'A tampered marksheet — someone edits 45 to 95 inside the university database — is integrity broken. Nothing was stolen, but something was changed, which can be worse.',
        'IRCTC getting knocked offline on tatkal day by a flood of junk traffic is availability broken. The trains run, the tickets exist — the counter just will not open. A DDoS attack, flooding a service with more requests than it can answer, is the classic availability killer.',
      ],
    },
    {
      kind: 'analogy',
      text: 'Think of a hospital file. Confidentiality is the ward only treating doctors may enter. Integrity is the chart staying untouched — nobody pencilled in a fake allergy. Availability is the hospital being open at 2 a.m. when the ambulance arrives. A hospital that leaks files, alters charts, or keeps its gates shut during an emergency has failed — and each failure has a different repair team.',
    },
    {
      kind: 'compare',
      heading: 'Five attacks you will meet first',
      rows: [
        ['Attack', 'In one line', 'First letter it breaks'],
        ['Malware', 'Harmful software sneaked onto a machine — viruses, spyware, ransomware.', 'All three — ransomware even locks you out'],
        ['Phishing', 'Fake messages that trick people into giving passwords or clicking bad links.', 'Confidentiality, then everything else'],
        ['DDoS', 'Flooding a service with junk traffic until real users cannot get in.', 'Availability'],
        ['Man-in-the-middle', 'Silently sitting between client and server, reading or editing the traffic.', 'Confidentiality and integrity'],
        ['Insider threat', 'Someone already trusted — staff, contractor, student — misusing that access.', 'Whichever letter they aim at'],
      ],
    },
    {
      kind: 'story',
      heading: 'Every defence guards a letter',
      body: [
        'The triad works in reverse too. Encryption and strict access control defend confidentiality. Hashes, signatures, and audit logs defend integrity. Backups, redundancy, and rate limits defend availability.',
        'So when you meet any defence in this course — firewalls, MFA, backups — ask which letter it protects. If you cannot name the letter, you do not yet understand the defence.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Every incident breaks at least one promise: Confidentiality, Integrity, or Availability.',
        'Data leak = C broke. Data altered = I broke. System down = A broke.',
        'Phishing opens the door; malware, MITM, DDoS, and insiders are what comes through.',
        'Every defence maps to a letter — if you cannot name the letter, study the defence again.',
      ],
    },
    {
      kind: 'scenario',
      heading: 'Your first triage: the college portal',
      body: [
        'Exam-results day. The college portal will not load. Students are furious online, and one claims his marks look wrong. Your senior says: classify it by letter before touching anything.',
        'You ask the triad questions in order. Is data exposed that should be private? That would be C. Are the displayed results different from the stored ones? That would be I. Is the service simply not responding? That is A.',
        'The server is alive but drowned in traffic — a bot swarm, not a hacker inside. So the first broken letter is Availability. Only after the portal is back do you verify that nobody read or edited anything. One incident can hide several broken letters; triage in C, I, A order, every time.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A database of customer phone numbers gets leaked online. Which letter broke?',
          options: ['Confidentiality', 'Integrity', 'Availability'],
          answer: 0,
          why: 'Wrong eyes saw the data. A leak is always a confidentiality failure.',
        },
        {
          q: 'A DDoS attack primarily breaks…',
          options: ['Integrity', 'Availability', 'Confidentiality'],
          answer: 1,
          why: 'A flood neither reads nor changes data — it just crowds real users out.',
        },
        {
          q: 'Someone edits marks stored in the result database. Which letter broke?',
          options: ['Availability', 'Confidentiality', 'Integrity'],
          answer: 2,
          why: 'The data was changed. Even one altered digit is an integrity failure.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Leak = C. Tamper = I. Outage = A. Classify first, fix second.',
        'Malware, phishing, DDoS, MITM, insider — know each one in a single line.',
        'Defences map to letters: encryption → C, hashes and logs → I, backups and redundancy → A.',
      ],
    },
  ],
};
