# Expense Tracker

A phone-first money tracker where every entry lands in **your own Google Sheet**.

**Live:** [trackexpense.vercel.app](https://trackexpense.vercel.app) (try the demo, no sign-in) · Android SMS import: [expense-tracker-mobile](https://github.com/kalashjain1010/expense-tracker-mobile)

<p>
  <img src="docs/screens/quick-add.webp" width="260" alt="Spend page: typing “250 swiggy, metro 40, 1.2k electricity” fills the Food, Travel and Rent categories" />
  <img src="docs/screens/month-check-in.webp" width="260" alt="Home: month check-in with daily average, budget per day, top category and savings rate" />
</p>

## Features

- **Type it like a text.** “250 swiggy, metro 40, 1.2k electricity” fills the category amounts and the note. Keyword rules do the work; Gemini (free tier) only helps with items the rules cannot place. Nothing is saved until you press Save.
- **Month check-in.** Daily average and pace against last month, how much you can spend per day to stay within budget, your biggest category, and how much of your income you kept. Computed on the device. An optional **AI tips** button asks Gemini for three tips based on those totals.
- **Your sheet, styled.** Sign in with Google and the app creates a formatted `Spend` / `Income` / `Card` spreadsheet in your Drive. Edit it by hand any time.
- **UPI SMS import** from the Android companion, with duplicate detection by UPI reference.
- **Works offline.** It's an installable PWA, and entries made offline are queued and synced later.
- **Private.** An optional 6-digit PIN lock, a public demo with sample data, and light and dark themes.

## How it fits together

```mermaid
flowchart LR
  subgraph Browser["Browser (PWA)"]
    UI["React 19 + Vite"]
    Review["Month check-in<br/>(on-device)"]
  end
  subgraph Vercel["Vercel function"]
    API["Express 5 API"]
    Rules["Keyword rules"]
  end
  UI -- "cookie session" --> API
  API -- "OAuth token" --> Sheets[("Your Google Sheet")]
  API --> DB[("Turso: user id, email,<br/>token, sheet id")]
  API --> Rules
  API -. "optional, totals only" .-> Gemini["Gemini free tier"]
```

| What | Where it lives |
|------|----------------|
| Spend, income and card rows | Only in your Google Sheet |
| Google id, email, refresh token, sheet id, PIN hash | Turso (libSQL) |
| Budget, pinned categories, recent notes | `localStorage` on your device |
| Sent to Gemini (if configured) | Quick-add item names you type, or month totals for tips. Never your sheet rows or notes. |

## Safety details

- Everything written to the sheet is validated on the server. Amounts must be between 0 and ₹10 crore, and text is length-capped and escaped so a note starting with `=`, `+`, `-` or `@` can't run as a spreadsheet formula (`server/src/cells.js`).
- AI calls have a per-user daily cap, an 8-second timeout, and a rules-only fallback. The app works fully without a Gemini key.

## Local setup

For production, see **[DEPLOY.md](DEPLOY.md)**.

1. Google Cloud project → enable **Sheets API** + **Drive API**
2. OAuth consent (Testing) → add yourself as test user
3. OAuth Web client redirect: `http://127.0.0.1:8787/auth/google/callback`
4. Configure env and run:

```bash
cp server/.env.example server/.env
cp web/.env.example web/.env
# fill GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / SESSION_SECRET
# optional: GEMINI_API_KEY from https://aistudio.google.com/apikey (free)
npm run install:all
npm run dev
```

- App: http://127.0.0.1:5173
- API: http://127.0.0.1:8787

## Tests

```bash
npm test --prefix server   # cell validation, quick-add parser, AI tip parsing, SMS import merge
npm test --prefix web      # month check-in logic
npm run lint --prefix web
```

CI (`.github/workflows/ci.yml`) runs all of these, plus a production build, on every pull request.

## Stack

- `web/`: React 19, React Router 7, Recharts, Vite 8, `vite-plugin-pwa`
- `server/`: Express 5, Google OAuth, Sheets and Drive APIs, Turso/libSQL, optional Gemini
- Hosting: Vercel serves the UI and API on the same domain, with Turso's free tier for the database

## Privacy

Money data lives only in your Google Sheet. Revoke access anytime under Google Account → Security → Third-party access.
