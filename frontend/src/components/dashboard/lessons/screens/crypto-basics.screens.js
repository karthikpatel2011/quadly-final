/* Crypto basics — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'stage',
      models: [
        { m: 'laptop', x: -2, name: 'laptop' },
        { m: 'cloud', x: 0.2, z: 0.8, s: 0.9, name: 'net' },
        { m: 'server', x: 2, name: 'server' },
      ],
      line: 'Your password is about to cross the internet.',
      act: { kind: 'tap3d', pick: 'net', hint: 'Tap what carries it.' },
    },
    {
      v: 'choose',
      options: ['Two-way', 'One-way', 'Slow'],
      ok: 1,
      line: 'A hash scrambles your password. Can it unscramble?',
    },
    {
      v: 'match',
      pairs: [
        ['HTTPS', 'Encrypted web'],
        ['Hash', 'Password check'],
        ['Digital signature', 'Authenticity'],
      ],
      line: 'Match the job.',
    },
    {
      v: 'choose',
      options: ['Asymmetric keys', 'Same key on both sides', 'No keys at all'],
      ok: 0,
      line: 'Strangers must share a secret. Which keys first?',
    },
    {
      v: 'stage',
      models: [
        { m: 'server', x: -1.8, name: 'server' },
        { m: 'cloud', x: 1.6, name: 'cloud' },
      ],
      line: 'Keys travel too.',
      act: { kind: 'tap3d', pick: 'cloud', hint: 'Tap where the keys fly.' },
    },
    {
      v: 'type',
      accept: ['https', 'https://'],
      line: 'The padlock in your browser means… type it.',
    },
    {
      v: 'choose',
      options: ['The site cannot scam you', 'The site is honest', 'The connection is encrypted'],
      ok: 2,
      line: 'Padlock on a scam site. What does it prove?',
    },
  ],
};
