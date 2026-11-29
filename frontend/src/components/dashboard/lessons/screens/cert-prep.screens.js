/* Cert prep — the career lesson: learn, drill, prove. */
export default {
  screens: [
    {
      v: 'stage',
      models: [{ m: 'laptop', x: 0, name: 'laptop' }],
      line: 'No degree? Certs carry you.',
      act: { kind: 'tap3d', pick: 'laptop', hint: 'Tap your study desk.' },
    },
    {
      v: 'choose',
      options: ['HR doors', 'visa lotteries', 'free hardware'],
      ok: 0,
      line: 'Security+ opens which doors?',
    },
    {
      v: 'match',
      pairs: [['learn', 'a course'], ['drill', 'practice tests'], ['prove', 'the exam']],
      line: 'The three-step ladder to certified.',
    },
    {
      v: 'choose',
      options: ['a ₹50,000 bootcamp', 'free videos + practice tests', 'buying every book'],
      ok: 1,
      line: 'The cheapest prep that actually works?',
    },
    {
      v: 'type',
      accept: ['security+', 'security plus', 'comptia security+', 'comptia security plus', 'securityplus', 'comptia security+ exam'],
      line: 'The exam most beginners start with?',
    },
    {
      v: 'choose',
      options: ['collect ten more certs', 'a longer email signature', 'one hands-on project'],
      ok: 2,
      line: 'Cert done. What makes it real?',
    },
  ],
};
