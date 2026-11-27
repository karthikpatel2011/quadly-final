import Logo from '../Logo.jsx';
import './marketing.css';

/* Contact — three real routes in: email, open roles, campus ambassadors.
   No forms that go nowhere; the mailto is the primary action. */

export default function ContactPage() {
  return (
    <main className="mk-page">
      <header className="mk-topbar">
        <a className="mk-logo" href="/" aria-label="Quadly home"><Logo /></a>
        <a className="mk-back" href="/">← Back to home</a>
      </header>

      <div className="mk-wrap">
        <section className="mk-hero">
          <p className="mk-kicker">Contact</p>
          <h1 className="mk-title">Talk to us.</h1>
          <p className="mk-sub">
            One inbox, read by the people building Quadly. Colleges, companies, students,
            press — it all lands in the same place.
          </p>
        </section>

        <section className="mk-contact" aria-label="Ways to reach Quadly">
          <div className="mk-contact__row">
            <div>
              <p className="mk-contact__label">General</p>
              <p className="mk-contact__desc">
                Questions about the product, partnerships, or your campus. We read everything
                and answer what deserves an answer.
              </p>
            </div>
            <div className="mk-contact__cta">
              <a className="mk-mail" href="mailto:hello@quadly.in">hello@quadly.in</a>
            </div>
          </div>

          <div className="mk-contact__row">
            <div>
              <p className="mk-contact__label">Work with us</p>
              <p className="mk-contact__desc">
                Open roles are published honestly — status, team, and location included.
              </p>
            </div>
            <div className="mk-contact__cta">
              <a className="mk-mail" href="/careers">Open roles →</a>
            </div>
          </div>

          <div className="mk-contact__row">
            <div>
              <p className="mk-contact__label">Campus ambassadors</p>
              <p className="mk-contact__desc">
                Run Quadly on your campus. Three tiers, real duties, and an application that
                takes five minutes.
              </p>
            </div>
            <div className="mk-contact__cta">
              <a className="mk-mail" href="/ambassadors">Apply as an ambassador →</a>
            </div>
          </div>

          <div className="mk-contact__row">
            <div>
              <p className="mk-contact__label">Privacy and terms</p>
              <p className="mk-contact__desc">
                How your data is handled, in plain language, under GDPR and India’s DPDP Act.
              </p>
            </div>
            <div className="mk-contact__cta">
              <a className="mk-mail" href="/privacy">Privacy →</a>
              <a className="mk-mail" href="/terms" style={{ marginLeft: 16 }}>Terms →</a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
