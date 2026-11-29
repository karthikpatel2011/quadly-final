/* Passwords and auth — teach → guide → quiz.
   First you proving yourself to a login (show), then the three factors,
   then the second lock — and only then the questions. */

export default {
  screens: [
    // TEACH — show you proving it, no failing possible
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'You, proving it' },
        { m: 'server', x: 2, name: 'srv', label: 'The login page' },
      ],
      line: 'Every login asks: prove it is you.',
    },
    // GUIDE — the glow points, tapping it is impossible to fail
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'You, proving it' },
        { m: 'server', x: 2, name: 'srv', label: 'The login page' },
      ],
      line: 'That proving step is authentication.',
      act: { kind: 'point', pick: 'laptop', hint: 'Tap the glowing machine.' },
    },
    // TEACH — the three factors appear on three machines
    {
      v: 'stage',
      talk: true,
      models: [
        { m: 'laptop', x: -2, name: 'laptop', label: 'Know — a password' },
        { m: 'phone', x: 0, name: 'phone', label: 'Have — an OTP' },
        { m: 'pc-tower', x: 2, name: 'pc', label: 'Are — a fingerprint' },
      ],
      line: 'Three kinds of proof, three factors.',
    },
    // QUIZ — on the factors just shown
    {
      v: 'match',
      pairs: [
        ['Something you know', 'Password'],
        ['Something you have', 'Phone OTP'],
        ['Something you are', 'Fingerprint'],
      ],
      line: 'Match each proof to its factor.',
    },
    // QUIZ
    {
      v: 'choose',
      options: ['One leak opens many doors', 'It is easy to remember', 'It saves you time'],
      ok: 0,
      line: 'You reuse one password on six sites.',
    },
    // GUIDE — the second lock glows
    {
      v: 'stage',
      models: [
        { m: 'phone', x: -1.5, name: 'phone', label: 'The second key' },
        { m: 'pc-tower', x: 1.5, name: 'pc', label: 'The first key' },
      ],
      line: 'Two locks: a thief needs both keys.',
      act: { kind: 'point', pick: 'phone', hint: 'Tap the glowing second key.' },
    },
    // QUIZ — on the lock just shown
    {
      v: 'type',
      accept: ['mfa', '2fa', 'otp'],
      line: 'Password plus OTP. Name this lock (short).',
    },
    // REMEMBER — the payoff of the second lock
    {
      v: 'choose',
      options: ['The site is broken', 'OTP came early today', 'Someone is logging in as you'],
      ok: 2,
      line: "An OTP arrives. You didn't log in.",
    },
  ],
};
