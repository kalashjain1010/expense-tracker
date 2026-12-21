import KharchaLogo from '../components/KharchaLogo'
import { loginUrl } from '../lib/api'
import { enterDemo } from '../lib/demoMode'

const features = [
  {
    title: 'Type it like a text',
    body: 'Write “250 swiggy, 40 metro” and the categories fill themselves. Review, then save.',
  },
  {
    title: 'See where the month is heading',
    body: 'A monthly check-in on pace, budget, and savings, plus optional free AI tips.',
  },
  {
    title: 'Works offline',
    body: 'Install it as an app. Entries made without signal queue up and sync later.',
  },
  {
    title: 'UPI SMS import',
    body: 'The Android companion reads bank SMS and suggests entries, so nothing is missed.',
  },
  {
    title: 'PIN lock',
    body: 'Add a 6-digit app PIN so a borrowed phone does not show your spending.',
  },
  {
    title: 'A real spreadsheet',
    body: 'Every row is in a Google Sheet you own. Filter it, chart it, or export it anytime.',
  },
]

const steps = [
  'Sign in with Google.',
  'We create a tidy Expense Tracker sheet in your Drive.',
  'Log from your phone or laptop. The sheet updates instantly.',
]

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export default function LoginPage() {
  const params = new URLSearchParams(window.location.search)
  const error = params.get('error')
  // Real navigation (not fetch) — Google OAuth cannot run as XHR
  const href = loginUrl() || '/auth/google'

  return (
    <div className="landing">
      <header className="landing-top">
        <span className="landing-brand">
          <KharchaLogo size={34} />
          Expense Tracker
        </span>
        <a className="landing-signin" href={href}>
          Sign in
        </a>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-copy">
            <p className="landing-eyebrow">Free · Open source · No ads</p>
            <h1 className="landing-title">
              Know where your money goes, in a sheet <em>you</em> own.
            </h1>
            <p className="landing-lead">
              A fast, phone-first tracker for spend, income, and credit-card bills. Every entry lands in your own
              Google Sheet, not on our servers.
            </p>

            {error ? (
              <p className="lock-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="landing-ctas">
              <a className="btn landing-google" href={href}>
                <GoogleMark />
                Continue with Google
              </a>
              <button type="button" className="btn ghost landing-demo" onClick={enterDemo}>
                Try the demo
              </button>
            </div>
            <p className="landing-note">The demo uses sample numbers. No account, nothing saved.</p>
          </div>

          <div className="landing-phone" aria-hidden>
            <img src="/app-preview.jpg" alt="" width="390" height="822" />
          </div>
        </section>

        <section className="landing-section" aria-labelledby="features-h">
          <h2 id="features-h">Everything a monthly budget needs, nothing it does not</h2>
          <ul className="landing-features">
            {features.map((f) => (
              <li key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-section landing-split" aria-labelledby="how-h">
          <div>
            <h2 id="how-h">Up and running in a minute</h2>
            <ol className="landing-steps">
              {steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
          <div className="landing-privacy">
            <h2>Private by design</h2>
            <p>
              Your rows live only in your Google Sheet. Our server keeps your Google id, email, sign-in token, and
              sheet id, and nothing else.
            </p>
            <p>
              Revoke access anytime under Google Account → Security → Third-party access. Your sheet stays yours.
            </p>
          </div>
        </section>
      </main>

      <footer className="landing-foot">
        <span>Built by Kalash Jain</span>
        <a href="https://github.com/kalashjain1010/expense-tracker" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </footer>
    </div>
  )
}
