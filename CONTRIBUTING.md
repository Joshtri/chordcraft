# Contributing to ChordCraft

Thanks for helping! ChordCraft is built for musicians, so contributions from musicians who don't code are just as welcome as code.

- [Ways to help](#ways-to-help)
- [Set up the project](#set-up-the-project)
- [Make a change](#make-a-change)
- [Commit messages](#commit-messages)
- [Pull requests](#pull-requests)
- [Where things live](#where-things-live)

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

**Without writing code**

> Never used GitHub? [Your first contribution, step by step](docs/first-contribution.md) shows how to add a chord diagram from your browser.

- Report a bug: a song or chord that shows up wrong is the most useful thing you can send. Paste the song text into the issue.
- Add a missing chord diagram yourself in [`packages/core/data/guitar-chords.json`](packages/core/data/README.md), or ask for one with the "Chord request" issue form.
- Add section names people use in your language (like `Reff` and `Bait` in Indonesian) to [`packages/core/data/sections.json`](packages/core/data/README.md).
- Translate the website or, later, the app.
- Try the app on your phone or with a screen reader and tell us what's hard to use.

**With code**

- Look for issues labelled [`good first issue`](https://github.com/Joshtri/chordcraft/labels/good%20first%20issue) or [`help wanted`](https://github.com/Joshtri/chordcraft/labels/help%20wanted).
- Comment on the issue to say you're taking it, so two people don't do the same work. If you go quiet for two weeks, someone else may pick it up.
- For anything bigger than a small fix, open an issue first so we can agree on the approach before you spend time on it.

## Set up the project

You need:

- [Bun](https://bun.sh) 1.x
- Git
- Only for the desktop app: [Rust and the Tauri prerequisites](https://tauri.app/start/prerequisites/)

```sh
git clone https://github.com/<your-username>/chordcraft.git
cd chordcraft
bun install
bun run dev
```

Open http://localhost:1420. The app works without any server; songs are stored in your browser (IndexedDB).

Useful commands (run from the repository root):

| Command | What it does |
| --- | --- |
| `bun run dev` | The app with live reload |
| `bun run test` | All tests (Vitest) |
| `bun run typecheck` | TypeScript check of every package |
| `bun run dev:site` | The landing page |
| `bun run build` | Full website build, the same as CI |

Inside a package folder you can also run its own scripts, for example `cd packages/core && bun run test:watch`.

### Working on accounts (optional)

The account API is only needed if you work on log in, sign up or the admin page:

```sh
cp apps/site/.dev.vars.example apps/site/.dev.vars
bun run dev:api     # API on http://localhost:8788 with a local test database
bun run dev         # in another terminal; the app forwards /api to it
```

The example file uses Cloudflare's public Turnstile test keys, so the bot check always passes locally, and emails are printed in the terminal instead of being sent.

### Desktop app (optional)

```sh
cd apps/web
bun run tauri dev
```

## Make a change

1. Fork the repository and create a branch from `main`: `git switch -c fix/transpose-slash-chords`.
2. Make your change. Keep it focused on one thing.
3. Add or update tests when you change behaviour in `packages/core`. Tests live next to the code (`*.test.ts`).
4. Run `bun run typecheck` and `bun run test` before pushing. CI runs them too, plus a full build.
5. Update the README or docs if you changed how something is used.

Code style: follow what is already there. TypeScript is strict, React components are function components, and comments explain *why* in plain English. Keep `packages/core` free of DOM, browser storage and Tauri code so it stays easy to test.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <what changed, in the imperative>
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `style`, `chore`, `ci`.
Scopes: `core`, `web`, `site`, `desktop`, or leave it out.

Examples:

```
feat(core): recognise "Interlud" as a misspelling of Interlude
fix(web): keep the cursor in place after transposing
docs: explain how to request a chord diagram
```

## Pull requests

- Fill in the pull request template, and link the issue (`Closes #123`).
- Small pull requests get reviewed faster. Several small ones beat one big one.
- For visual changes, add a before/after screenshot.
- A maintainer will review, usually within a few days. It's normal to get change requests; it's not a judgement of you.
- Pull requests are squash-merged, so the title should read as a good commit message.

## Where things live

| You want to change… | Look in |
| --- | --- |
| How chords are read or transposed | `packages/core/src/chord.ts`, `notes.ts` |
| The `[G]lyrics` format, chords list | `packages/core/src/sheet.ts` |
| Chord diagrams (no code needed) | `packages/core/data/guitar-chords.json` ([guide](packages/core/data/README.md)) |
| Section names and their aliases (no code needed) | `packages/core/data/sections.json` |
| Pasting from chord sites | `packages/core/src/ugImport.ts` |
| Tabs, strumming patterns | `packages/core/src/tab.ts`, `strum.ts` |
| ChordPro / text export and import | `packages/core/src/export/` |
| Which diagram is shown for a chord | `packages/core/src/shapes/lookup.ts` |
| The app's screens and components | `apps/web/src/ui/` |
| Log in and accounts in the app | `apps/web/src/auth/` |
| Landing page text (English, Indonesian) | `apps/site/src/locales/` |
| The account API | `apps/site/functions/api/`, `apps/site/server/` |

Questions? Open a [discussion](https://github.com/Joshtri/chordcraft/discussions) or ask in your issue. There are no silly questions.
