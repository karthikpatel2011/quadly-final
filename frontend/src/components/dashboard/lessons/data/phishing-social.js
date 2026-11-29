/* Lesson: Phishing and social engineering.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Phishing and social engineering',
  sections: [
    {
      kind: 'story',
      heading: 'Hacking the human',
      body: [
        'You know the CIA triad, passwords, and crypto basics. Now meet the attack that skips all of that.',
        'An attacker wants your account. Cracking modern encryption takes centuries. Guessing a strong password takes luck.',
        'Asking you for the password takes ten seconds — if the ask looks real.',
        'That is social engineering: hacking the human instead of the machine. It attacks trust, fear, and habit, not code.',
        'It is also the cheapest way in. Every target installs the vulnerability for free — people want to help, fear trouble, and click fast.',
        'Most real breaches start with one message, not one exploit. Firewalls cannot stop a message that a human invites in.',
      ],
    },
    {
      kind: 'terms',
      heading: 'One scam, many channels',
      items: [
        ['Social engineering', 'Manipulating people, not machines, into giving access, money, or information.'],
        ['Phishing', 'A fake message, usually email, that tricks you into clicking a bad link or entering credentials.'],
        ['Spear phishing', 'Phishing aimed at one named person, using real details about them to feel genuine.'],
        ['Smishing', 'Phishing by SMS or WhatsApp — the UPI and "KYC expiry" texts every Indian phone gets.'],
        ['Vishing', 'Phishing by voice call — the "bank officer" who says one word more and takes your OTP.'],
        ['Pretexting', 'Inventing a believable story, like a "hostel fee problem", to pull information out of you.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'The anatomy of a phish',
      steps: [
        'Every phish is built from the same four parts. Learn the parts and you can spot any phish.',
        'Part one: urgency. Your account closes tonight. Your refund expires in two hours.',
        'Urgency exists to make you act before you think. No real bank needs panic speed.',
        'Part two: authority. The sender claims to be the bank, IRCTC, a professor, or your dean.',
        'Authority exists to make you obey. We are trained not to question people above us.',
        'Part three: a lookalike domain. Not sbi.co.in but sbi-kyc-update.co — close enough at a glance.',
        'Part four: the payload. A link to a fake login page, or an attachment that installs malware.',
        'Remove any one part and the phish fails. So slow down, verify the sender, and read the domain.',
      ],
    },
    {
      kind: 'analogy',
      text: 'A firewall is a strong gate on a hostel wall. It checks everyone who tries to climb the wall. It cannot check people who walk in through the main door because a "warden" phoned them. Phishing is that call. The attacker speaks in a warden voice and says "I lost my key, let me in." The gate was never broken — someone inside opened it. That is why security is people plus technology, never technology alone.',
    },
    {
      kind: 'example',
      body: [
        'Here is the message pattern every Indian phone receives at some point.',
        '"Dear customer, your ATM card is blocked. Update your KYC immediately or your account will be frozen tonight." Then a link.',
        'The link opens a fake KYC page. It asks for card number, expiry, CVV, and then an OTP "for verification".',
        'It is not for verification. An OTP is the final key to your money. No bank, no UPI app, and no KYC process ever needs it.',
        'Same costume, different brand: "IRCTC refund pending", "You won a cashback", "Power cut tonight".',
        'Urgency tonight, authority bank, payload link. The anatomy never changes — only the brand on the costume does.',
      ],
    },
    {
      kind: 'story',
      heading: 'One click beats a thousand firewalls',
      body: [
        'A college can spend lakhs on firewalls, antivirus, and monitoring. All of that defends machines.',
        'Phishing attacks the person using the machine. One distracted click can beat the whole budget.',
        'The clicked link can steal a session cookie, run malware, or capture a typed password.',
        'Attackers know this. It is cheaper to buy email lists than to buy zero-day exploits.',
        'For defenders this is good news in disguise. The cheapest defence is also human: a habit of pausing and verifying.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'The class group forwards an email: "Final-year fee portal closes today. Pay now: pay-fees-vit.edu.in/urgent". Sent from dean@vit-edu.in.',
        'You have 30 seconds before someone clicks. Spend them like this.',
        'Seconds 1–5: slow down. Urgency in the subject line is itself a warning sign, not a reason to hurry.',
        'Seconds 6–15: read the sender domain character by character. vit-edu.in is not vit.edu.in. Lookalikes swap letters or add hyphens.',
        'Seconds 16–20: hover the pay button without clicking and read the real URL in the preview bar.',
        'Seconds 21–25: verify out of band. Call the office or message the dean on the official channel — never by replying.',
        'Seconds 26–30: report it. Forward to the IT team and warn the group, so the click count stays at zero.',
        'If even one check fails, do not click. No fee deadline is worth a drained account.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Social engineering attacks trust and fear, not code.',
        'Every phish has four parts: urgency, authority, lookalike domain, payload.',
        'Urgency is a defect of the message, not a fact of the situation.',
        'Read domains character by character — one letter can be a whole scam.',
        'Verify out of band, through a channel the attacker does not control.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'A WhatsApp text says "SBI KYC expired, account blocks at 9 PM, visit sbi-kyc-update.in". What is the clearest red flag?',
          options: [
            'The message mixes Hindi and English',
            'Urgency plus a lookalike domain pushing you to click fast',
            'SBI never uses WhatsApp at all',
          ],
          answer: 1,
          why: 'Urgency and a lookalike domain are two of the four parts of every phish. The channel alone is not the tell.',
        },
        {
          q: 'Why does spear phishing succeed more often than bulk phishing?',
          options: [
            'It uses real personal details, so the target trusts it',
            'It is sent to far more people at once',
            'It always carries a malware attachment',
          ],
          answer: 0,
          why: 'It researches you first — name, college, recent order — so the lie feels personal.',
        },
        {
          q: 'An email from "the dean" carries a fee link. Which check actually helps?',
          options: [
            'The logo looks official, so it is safe',
            'Reply to the same email and ask if it is real',
            'Compare the sender domain with the real one and confirm through another channel',
          ],
          answer: 2,
          why: 'Logos are copy-pasted and replies reach the attacker. Domain reading plus out-of-band confirmation is the reliable pair.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'No bank, no UPI app, and no college ever needs your OTP. Anyone who asks is the scam.',
        'Real work survives a delay. Fake work demands speed.',
      ],
    },
  ],
};
