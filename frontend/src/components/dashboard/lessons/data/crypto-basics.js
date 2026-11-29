/* Lesson: Cryptography basics.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Cryptography basics',
  sections: [
    {
      kind: 'story',
      heading: 'Locks, not magic',
      body: [
        'You already know the trip: your packets cross your Wi-Fi, routers, an ISP, and a pile of machines you do not own. At rest, your data sits on disks you also do not own. Anyone on that road could look.',
        'Cryptography is the maths of locks — turning readable data into noise that only the right key can undo. No heavy maths in this lesson. Just keys, and who holds them.',
        'The goal is secrecy in two places: in transit, while data travels, and at rest, while it sits on a disk. Both places are guarded by the same small set of locks you are about to learn.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Six words that carry the whole subject',
      items: [
        ['Encryption', 'Scrambling readable data into noise; only a key turns it back.'],
        ['Decryption', 'Using the key to turn the noise back into readable data.'],
        ['Symmetric encryption', 'One shared key both locks and unlocks. Fast — but both sides need the same key.'],
        ['Asymmetric encryption', 'A public key (share freely) locks; a matching private key (never shared) unlocks.'],
        ['Hash', 'A one-way fingerprint of data — same input, same fingerprint, impossible to reverse.'],
        ['Digital signature', 'Data stamped with a private key, so anyone can verify who sent it and that it is unchanged.'],
      ],
    },
    {
      kind: 'analogy',
      text: 'A symmetric key is a house key shared by flatmates: one key, every door, and you must secretly hand a copy to each new guest. An asymmetric pair is a padlock you hand out already open: any stranger can snap it shut on a box addressed to you — that is your public key at work — but only your private key, the one key you never shared, opens it.',
    },
    {
      kind: 'compare',
      heading: 'Symmetric vs asymmetric',
      rows: [
        ['Point', 'Symmetric — one shared key', 'Asymmetric — public + private pair'],
        ['Keys', 'One key; both sides must already hold it', 'Two keys: public locks, private opens'],
        ['Speed', 'Very fast — used for bulk data', 'Slow — used for small things, like agreeing keys'],
        ['The catch', 'How do you share the key safely in the first place?', 'The private key must never, ever leave its owner'],
        ['Where you meet it', 'Wi-Fi (WPA2/3), disk encryption, VPN tunnels', 'HTTPS certificates, signatures, WhatsApp'],
      ],
    },
    {
      kind: 'flow',
      heading: 'How HTTPS uses both, in seven steps',
      steps: [
        'You open your bank\'s site. Your browser and the server have never met and share no key yet.',
        'The server presents a certificate — its identity papers — with a public key attached.',
        'Browser and server run a short asymmetric handshake: maths with the public key lets both sides agree on a fresh secret without ever sending the secret itself.',
        'Both sides now hold the same fresh session key.',
        'Everything after — your password, your balance, the pages — is locked with fast symmetric encryption using that session key.',
        'Anyone watching the middle sees only noise and a certificate — not your password.',
        'Asymmetric to agree, symmetric to talk. The padlock hands out public keys; the house key does the heavy lifting.',
      ],
    },
    {
      kind: 'story',
      heading: 'Hashing: the fingerprint that cannot be un-fingerprinted',
      body: [
        'Encryption is a lock with a key. Hashing is a shredder with no undo button. Feed any file or password in, get a fixed fingerprint out — the same input always yields the same fingerprint, and no fingerprint can be reversed into the input.',
        'Change one letter of a document and the fingerprint changes completely. That sensitivity makes hashing the natural integrity check: sites publish a checksum — the fingerprint of a download — beside the file, you hash your copy, and a match means it arrived untouched.',
        'You met this last lesson: good sites store salted hashes of passwords, not passwords. Same one-way idea, same reason — the server needs to recognise you, not to read you.',
      ],
    },
    {
      kind: 'example',
      heading: 'India runs on this every single day',
      body: [
        'Every UPI payment and every bank app login travels over HTTPS — asymmetric handshake first, symmetric conversation after. WhatsApp is end-to-end encrypted: the keys live on your phone and your mother\'s phone, so not even WhatsApp can read the chat in between.',
        'When you downloaded a Linux ISO in the earlier module, the mirror listed a checksum next to the file. Hash your 4 GB download; a match proves not one bit flipped on the way from the mirror.',
        'Phone and app updates are digitally signed. The vendor signs with its private key; your phone verifies with the matching public key before installing. A fake update fails the check and never gets in.',
      ],
    },
    {
      kind: 'scenario',
      heading: 'Why scans keep flagging your crypto',
      body: [
        'You point a scanner at a practice web server and it reports: "TLS 1.0 enabled", "certificate expired 43 days ago", "weak cipher 3DES offered". Three warnings about the same thing.',
        'Locks age. Old protocols like SSL and early TLS had flaws later proven in public; weak ciphers are doors with short, breakable keys; an expired certificate is identity paper that ran out, so every browser now warns visitors away.',
        'Cryptography is not install-and-forget. Protocols get patched or retired just like any software, and certificates expire on purpose so identities get re-checked. When a scan flags your crypto, it is saying one thing: this lock is rusted — replace it before someone notices.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'Secrecy in transit and at rest — the same locks guard both places.',
        'Symmetric = one shared key, fast. Asymmetric = public padlocks, one private opener.',
        'HTTPS: asymmetric to agree on a session key, symmetric for the conversation.',
        'Hashing is a one-way fingerprint: passwords in databases, checksums on downloads.',
        'Signatures prove who sent data and that it has not changed since.',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'In HTTPS, the asymmetric handshake is used to…',
          options: ['Encrypt the whole conversation', 'Agree on a shared session key', 'Hash the server\'s certificate'],
          answer: 1,
          why: 'Asymmetric maths agrees the secret; fast symmetric encryption does the actual talking.',
        },
        {
          q: 'You hash a downloaded ISO and it does not match the site\'s checksum. Most likely…',
          options: ['Nothing — checksums are decorative', 'The certificate expired', 'The file changed in transit — do not use it'],
          answer: 2,
          why: 'Same input, same fingerprint. A mismatch means the data changed — integrity broken.',
        },
        {
          q: 'Which key does a website share with everyone?',
          options: ['Its public key', 'Its private key', 'Its session key'],
          answer: 0,
          why: 'Public keys are padlocks, handed out freely. The private key never leaves the owner.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'In transit and at rest — the two places data needs locks.',
        'Asymmetric to agree, symmetric to talk: that is HTTPS.',
        'Hash = one-way fingerprint. Signature = authenticity stamp. Rusted crypto gets replaced.',
      ],
    },
  ],
};
