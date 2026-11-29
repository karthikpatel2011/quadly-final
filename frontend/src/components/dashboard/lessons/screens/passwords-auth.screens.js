/* Passwords and auth — one picture, one line, one action per screen. */
export default {
  screens: [
    {
      v: 'choose',
      options: ['Rahul@123', 'blue-tiger-mango-rain', 'Password@123'],
      ok: 1,
      line: 'Pick the password that survives a leak.',
    },
    {
      v: 'match',
      pairs: [
        ['Something you know', 'Password'],
        ['Something you have', 'Phone OTP'],
        ['Something you are', 'Fingerprint'],
      ],
      line: 'Three locks, three kinds of keys.',
    },
    {
      v: 'choose',
      options: ['One leak opens many doors', 'It is easy to remember', 'It saves you time'],
      ok: 0,
      line: 'You reuse one password on six sites.',
    },
    {
      v: 'stage',
      models: [
        { m: 'server', x: -2, name: 'app' },
        { m: 'database', x: 1.8, name: 'db' },
      ],
      line: 'Hashed passwords never leave.',
      act: { kind: 'tap3d', pick: 'db', hint: 'Tap where passwords sleep.' },
    },
    {
      v: 'type',
      accept: ['mfa', '2fa', 'two factor', 'two-factor', 'twofactor', 'multi factor', 'multi-factor', 'multifactor'],
      line: 'Password plus OTP. Name this lock (short).',
    },
    {
      v: 'choose',
      options: ['The site is broken', 'OTP came early today', 'Someone is logging in as you'],
      ok: 2,
      line: "Your OTP arrives and you didn't log in.",
    },
    {
      v: 'stage',
      models: [
        { m: 'phone', x: -1.5, name: 'phone' },
        { m: 'pc-tower', x: 1.5, name: 'pc' },
      ],
      line: 'Two locks. A thief needs both keys.',
      act: { kind: 'tap3d', pick: 'phone', hint: 'Tap the second key.' },
    },
  ],
};
