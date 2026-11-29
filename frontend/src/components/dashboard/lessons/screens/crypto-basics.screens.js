/* Crypto basics — teach → guide → quiz.
   First the secret crossing the internet plain vs encrypted (show, talk),
   then each tool gets a stage — encryption, hash, signature —
   and only then the questions. */

export default {
  screens: [
    // TEACH — show plain meeting encrypted, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'plain' },
        { m: 'server', x: 2, name: 'server', label: 'encrypted' },
      ],
      line: 'Your password is about to cross the internet.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'plain' },
        { m: 'server', x: 2, name: 'server', label: 'encrypted' },
      ],
      line: 'Scramble it before it leaves your hands.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing sender.' },
    },
    // TEACH — encryption, two-way
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Locks with a key' },
        { m: 'server', x: 2, name: 'server', label: 'Unlocks with a key' },
      ],
      line: 'Encryption is two-way: lock, then unlock.',
    },
    // GUIDE — hash, one-way: the glow points at the result
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Your password' },
        { m: 'server', x: 2, name: 'hash', label: 'A one-way hash' },
      ],
      line: 'A hash scrambles; nobody unscrambles it.',
      act: { kind: 'point', pick: 'hash', hint: 'Tap the glowing hash.' },
    },
    // TEACH — signature, authenticity
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Signs' },
        { m: 'server', x: 2, name: 'server', label: 'Verifies' },
      ],
      line: 'A digital signature proves authenticity.',
    },
    // QUIZ — on the three tools just shown
    {
      v: 'match',
      pairs: [
        ['Hash', 'One-way'],
        ['Encryption', 'Two-way'],
        ['Signature', 'Authenticity'],
      ],
      line: 'Match each tool to its power.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['Asymmetric keys', 'Same key on both sides', 'No keys at all'],
      ok: 0,
      line: 'Strangers must share a secret. Which keys first?',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['The site cannot scam you', 'The site is honest', 'The connection is encrypted'],
      ok: 2,
      line: 'Padlock on a scam site. What does it prove?',
    },
    // REMEMBER — recall the padlock by typing it
    {
      v: 'type',
      accept: ['https', 'https://'],
      line: 'The padlock in your browser means… type it.',
    },
  ],
};
