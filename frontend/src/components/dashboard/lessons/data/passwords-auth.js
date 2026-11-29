/* Lesson: Passwords and authentication.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Passwords and authentication',
  sections: [
    {
      kind: 'story',
      heading: 'Most hacks start with a password',
      body: [
        'Ask a beginner what hacking looks like and they picture green code racing down a black screen. Real breaches are duller: someone typed a password that was already known.',
        'Authentication is proving you are you — the front door of every account. Attackers rarely smash this door. They find the key under the mat.',
        'This lesson is about doors and keys: how proving identity works, why one reused password topples everything, and the two upgrades that stop most account takeovers.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words for this lesson',
      items: [
        ['Authentication', 'Proving you are you — the check that decides whether you get in at all.'],
        ['Authorization', 'What you may do once you are in. First you are known, then you are limited.'],
        ['Factor', 'A category of proof: something you know, something you have, or something you are.'],
        ['MFA', 'Multi-factor authentication — proving yourself with two different factors, not one.'],
        ['OTP', 'One-time password — a short code, valid for minutes, sent to a device you hold.'],
        ['Credential stuffing', 'Botting one leaked email-password pair against hundreds of other login pages.'],
      ],
    },
    {
      kind: 'story',
      heading: 'Three ways to prove it is you',
      body: [
        'Something you know: a password, a PIN, a security answer. Cheap and universal — and leakable, because anything you know can be phished or guessed.',
        'Something you have: your phone, a bank token, an OTP that dies in five minutes. Stealing it means physically taking a device or its SIM.',
        'Something you are: fingerprint, face, iris — biometrics. Hard to lose, hard to fake, and awkward to change if compromised.',
        'One factor alone is one lock — and every lock can be picked. Security grows when factors are combined, because stealing a password does not also steal your thumb.',
      ],
    },
    {
      kind: 'example',
      heading: 'The OTP you already use every day',
      body: [
        'You log in to your bank with a password, and the app immediately asks for a 6-digit OTP sent to your phone. That is MFA happening in front of you: something you know (the password) plus something you have (your phone).',
        'UPI payments need a UPI PIN. Aadhaar e-KYC sends an OTP. Booking a Tatkal ticket asks for one. India quietly runs on the second factor — and you have been using it for years.',
        'The flip side: never share an OTP. No bank, delivery agent, or KYC caller will ever ask for it. OTP scams work because victims hand over the "have" factor themselves.',
      ],
    },
    {
      kind: 'flow',
      heading: 'How one leaked password topples everything',
      steps: [
        'You use one password everywhere, because remembering twelve is painful. Fair.',
        'A small shopping site gets breached. Its database leaks — including your email and that password.',
        'Criminals feed the pair to bots that try it on Gmail, Amazon, Zomato, Paytm — hundreds of logins a minute. That is credential stuffing.',
        'Most sites reject it. But the two accounts where you reused the password accept it.',
        'One of them is your email — and whoever owns your email can reset the password on almost everything else.',
        'Twelve dominoes, one breach. Reuse was the domino; the leaked site merely tipped it.',
      ],
    },
    {
      kind: 'analogy',
      text: 'Reusing a password is carrying one key that opens your house, your bike, your bank locker, and your office. Lose it once — or hand it to one careless shopkeeper — and you have lost everything at once. A password manager hands you a different, heavier key for every door, and carries the whole keyring for you.',
    },
    {
      kind: 'story',
      heading: 'The single best upgrade: a password manager',
      body: [
        'A password manager is an app that creates one long, unique password for every site and stores them all behind a single master password — the only one you ever memorise or type.',
        'Why is this the single best upgrade you can make? Because it makes uniqueness effortless. You stop reusing, so one breach stays one breach. You stop inventing weak passwords like rahul@1998, because you no longer have to remember them.',
        'Vaults sync across your phone and laptop, and browsers now ship one built in. One evening of setup deletes an entire class of attack — and that trade will never get better than this.',
      ],
    },
    {
      kind: 'compare',
      heading: 'Weak vs strong vs passphrase',
      rows: [
        ['Kind', 'Example', 'Verdict'],
        ['Weak', 'rahul@1998, 123456, name + birth year', 'On every cracking list; dies in seconds'],
        ['Strong', 'Kp9#vQ2$wLm7!RtZ', 'Hard to guess but impossible to remember — so people reuse it. A manager fixes that.'],
        ['Passphrase', 'mango-thunder-copper-rickshaw!42', 'Long words are easy for you, brutal for machines. Length beats clever symbols.'],
      ],
    },
    {
      kind: 'story',
      heading: 'Why the site should not know your password',
      body: [
        'Ever clicked "forgot password" and had a site email you your actual password? That is a red flag, not a service.',
        'A good site never stores your password. It stores a salted hash — a one-way fingerprint of your password mixed with a pinch of random data called salt, which cannot be reversed back into the password.',
        'When you log in, the site hashes what you typed and compares fingerprints. If thieves steal the whole table, they walk away with fingerprints, not passwords. A site that knows your password is one breach away from leaking it.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Authentication = proving you are you. Know, have, are — three factors.',
        'Never reuse a password; one breach becomes credential stuffing against every other account.',
        'A password manager with unique passwords is the single best security upgrade you can make.',
        'MFA adds the second lock: password (know) + OTP on your phone (have).',
        'Never share an OTP — no real bank or agent ever asks for it.',
      ],
    },
    {
      kind: 'scenario',
      heading: 'A classmate\'s account disappears',
      body: [
        'A classmate\'s Instagram is gone one morning. The recovery email was changed by someone else. He insists his password was "strong" — and it was.',
        'Three questions find the domino. Did you reuse that password anywhere? Yes — an old shopping app that was breached last year. Was MFA on? No. Did you get an OTP you did not request? He did, and ignored it — that was the takeover being blocked by the second lock he never turned on.',
        'The fix, in order: recover the account, turn on MFA, then put every password behind a manager so nothing is ever reused. The attack was boring — a stuffed credential — and the fix is boring too. That is what good security looks like.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'An OTP sent to your phone is which factor?',
          options: ['Something you are', 'Something you know', 'Something you have'],
          answer: 2,
          why: 'It arrives on a device you hold — the "have" factor, valid only for minutes.',
        },
        {
          q: 'The single best upgrade for your accounts is…',
          options: [
            'A password manager giving every site a unique password',
            'Changing your password every single day',
            'Adding more security questions',
          ],
          answer: 0,
          why: 'Unique passwords end reuse, and the manager remembers them so you do not have to.',
        },
        {
          q: 'A site emails you your actual password when you click "forgot". That means…',
          options: ['Excellent customer service', 'It stores passwords in readable form — avoid it', 'Your password is very strong'],
          answer: 1,
          why: 'Proper sites store salted hashes, which can never be mailed back to you.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Know, have, are — stack factors; never settle for one.',
        'Reuse is the domino. Unique per site, stored in a manager.',
        'Good sites store salted hashes — never your password itself.',
      ],
    },
  ],
};
