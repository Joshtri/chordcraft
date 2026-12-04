# ChordCraft landing page

Marketing site for ChordCraft in English (`/`) and Indonesian (`/id/`).
Vite + React + Tailwind v4 + i18next.

Look: clean and neutral, following the landing-page-design skill, with layout references from 21st.dev
(floating island navbar, centered hero over a product frame, bento feature cards, card download options, two-column FAQ).
White / black surfaces, one amber accent kept for chord names. Font: Geist, with Geist Mono only for chords.

| Command | What it does |
| --- | --- |
| `bun run dev` | Site at http://localhost:5180 |
| `bun run build` | Type check, then the landing page alone in `dist/` |
| `bun run build:site` | The whole website: landing page plus the web app (from `apps/web`) in `dist/app/`. Upload this `dist/`. |
| `bun run preview` | Serve `dist/` locally |
| `bun run deploy` | `build:site`, apply database changes, then upload `dist/` and the API to Cloudflare Pages (project `chordcraft`, live at https://chordcraft-60z.pages.dev) |
| `bun run dev:api` | The site plus the account API on http://localhost:8788, with a local test database. The app's dev server sends `/api` here. |
| `bun run make-admin you@example.com` | Lets that account open `/admin`. Add `--local` for the test database, `--remove` to undo. |

## Before deploying

Set these in `.env`:

- `VITE_SITE_URL`: the real domain (used for canonical, hreflang and share links)
- `VITE_APP_URL`: where the web app lives (default `/app/`)
- `VITE_DOWNLOAD_WINDOWS`, `VITE_DOWNLOAD_MAC`: installer links. Leave empty: `build:site` fills them in for any installer it finds (see below), and an installer that isn't built shows "Coming soon".
- `VITE_CONTACT_EMAIL`: shown on the privacy and terms pages. While it's empty, their Contact sections are hidden.

## Accounts

Accounts are optional: the app (web and desktop) works without one, and people can sign up or log in from its Settings menu. Songs always stay on each device; the account only holds the email.

- `functions/api/`: the API, run by Cloudflare Pages Functions. `auth/signup`, `auth/login`, `auth/logout`, `auth/me`, `auth/account` (delete) and `admin/stats`.
- `server/auth.ts`: shared code. Passwords are hashed with PBKDF2 (100,000 rounds, the Workers maximum). Sessions last 90 days and renew while in use; only a hash of each token is stored. 10 wrong passwords lock an email for 15 minutes.
- The website gets an HttpOnly cookie. The desktop app runs on another origin (`tauri.localhost`), so it gets the token in the response and sends it as a header.
- `migrations/`: database tables, in the D1 database `chordcraft-db` (see `wrangler.toml`). `bun run deploy` applies new ones.
- `/admin` (`admin.html`, `src/pages/Admin.tsx`): total accounts, new and active users, web vs desktop, sign ups per day and the newest accounts. Only admin accounts can load it. Admins also see "User stats" in the app's settings menu.
- `auth/options` tells the login screen what to show. `auth/forgot-password`, `auth/reset-password`, `auth/verify-email` and `auth/resend-verification` handle the emailed links, which open `/app/?reset=…` and `/app/?verify=…`.
- Confirming the email is optional: the app works right away and shows a reminder until it is confirmed. `/admin` shows how many accounts confirmed.

### Bot check (Turnstile)

Sign up and "forgot password" need a passed Cloudflare Turnstile check (`server/turnstile.ts`). The site key and allowed hostname are in `wrangler.toml` under `[vars]`; the secret is a Pages secret (`TURNSTILE_SECRET`). If you add a custom domain, add it to the widget in the Cloudflare dashboard (Turnstile) and to `TURNSTILE_HOSTNAMES`.

Turnstile can't run inside the desktop window, so the desktop app opens sign up and "forgot password" in the browser.

For local development, copy `.dev.vars.example` to `.dev.vars`. It uses Cloudflare's test keys, which always pass, and emails are printed in the `bun run dev:api` console instead of being sent.

### Turning on email

Confirmation and reset emails stay off (no reminder, no "Forgot password?" link) until sending is set up. It needs a domain of your own:

1. Add the domain to Cloudflare, then run `bunx wrangler email sending enable your-domain.com`.
2. Create an API token with the **Email Sending: Edit** permission (dash.cloudflare.com → My Profile → API Tokens), then store it: `bunx wrangler pages secret put EMAIL_API_TOKEN --project-name chordcraft`.
3. Store your Cloudflare account ID the same way: `bunx wrangler pages secret put CF_ACCOUNT_ID --project-name chordcraft`.
4. Set `EMAIL_FROM` in `wrangler.toml` to an address on that domain, such as `no-reply@your-domain.com`, and run `bun run deploy`.

## Desktop installers

Run `bun run tauri build` in `apps/web` first. `build:site` then copies the Windows installer to `/downloads/ChordCraft-windows-x64-setup.exe` and turns its download button on by itself. A macOS `.dmg` works the same way, but it has to be built on a Mac. The installers aren't code signed yet, so Windows shows a SmartScreen warning on first run.

Your host should serve `404.html` for unknown paths (Netlify, Cloudflare Pages and GitHub Pages do this by default).

## Where things are

- `src/locales/en.ts`, `src/locales/id.ts`: all page copy. TypeScript makes sure both have the same keys.
- `src/i18n.ts`: language setup. The home page has one URL per language; the choice is remembered in localStorage.
- `src/styles.css`: colour tokens (light and dark), named text styles (`heading-1`, `body-3`, `caption-3`, ...), `btn-primary` / `btn-secondary`, the hero text gradient and the motion pieces.
- `src/components/`: one file per section, in page order: Hero (headline, CTA and the working editor), Problem, Features (bento), Tagline, HowItWorks, Download, Faq, FinalCta, Footer. `Section.tsx` holds the shared section header.
- `public/og.png`: share image (1200×630).
