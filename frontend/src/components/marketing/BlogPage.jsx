import Logo from '../Logo.jsx';
import './marketing.css';

/* Blog — one real destination for the top-bar link. No fake posts: the
   first entries are the build itself, and everything else is honestly
   "being written". */

const POSTS = [
  {
    id: 'build-notes',
    label: 'Build notes',
    title: 'The simulated first job, and why we stopped building practice questions',
    state: 'Being written',
    excerpt:
      'How Quadly moved from drill apps to a fictional company — a manager, real tickets, honest reviews — and what five student testers changed in the first ten minutes.',
  },
  {
    id: 'on-open',
    label: 'Openly',
    title: 'Tested with students before anyone pays',
    state: 'Being written',
    excerpt:
      'The stop-rule, the honesty lines, and why the pricing page says prices are placeholders until students have said otherwise.',
  },
];

export default function BlogPage() {
  return (
    <main className="mk-page">
      <header className="mk-topbar">
        <a className="mk-logo" href="/" aria-label="Quadly home"><Logo /></a>
        <a className="mk-back" href="/">← Back to home</a>
      </header>

      <div className="mk-wrap">
        <section className="mk-hero">
          <p className="mk-kicker">Blog</p>
          <h1 className="mk-title">The Quadly blog.</h1>
          <p className="mk-sub">
            Build notes, what student tests change, and the honest numbers.
            Written in the open — no ghostwritten thought leadership.
          </p>
        </section>

        <section className="mk-blog" aria-label="Posts">
          {POSTS.map((p) => (
            <article className="mk-blog__post" key={p.id}>
              <p className="mk-kicker">{p.label}</p>
              <h2 className="mk-blog__title">{p.title}</h2>
              <p className="mk-contact__desc">{p.excerpt}</p>
              <span className="mk-blog__state">{p.state}</span>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
