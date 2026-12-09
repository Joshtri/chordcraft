<div align="center">

<img src="apps/web/public/icon.svg" alt="" width="64" height="64">

# ChordCraft

**Write chord sheets the easy way.** Type a chord in square brackets before a word, and ChordCraft shows it above the lyrics, transposes it, and shows you how to play it.

[**Try it in your browser →**](https://chordcraft-60z.pages.dev/app/) · [Website](https://chordcraft-60z.pages.dev) · [Song format guide](docs/song-format.md) · [Contribute](CONTRIBUTING.md) · [Good first issues](https://github.com/Joshtri/chordcraft/labels/good%20first%20issue)

[![CI](https://github.com/Joshtri/chordcraft/actions/workflows/ci.yml/badge.svg)](https://github.com/Joshtri/chordcraft/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshot-dark.png">
  <img src="docs/images/screenshot-light.png" alt="ChordCraft editor: song text with [G]bracket chords on the left, the chord sheet with chord diagrams on the right">
</picture>

<!-- TODO: add a short GIF (docs/images/demo.gif) showing typing a chord, transposing and pasting from a chord site. -->

## Why ChordCraft

```
Verse 1
[G]Strumming in the morning [C]light
[Em]Finding out the [D]chords are right
```

That's the whole format. No accounts, no uploads: songs stay on your device.

## Features

- **Chords above lyrics** from simple `[G]bracket` text, with live preview side by side
- **Transpose** the whole song in one click, keeping flat or sharp spelling (`Bb` stays `Bb`)
- **Chord diagrams** for every chord in the song, with alternate fingerings, left-handed mode, and an honest note when a rare chord falls back to a simpler shape
- **Paste from chord sites**: "chords above lyrics" text (as on Ultimate Guitar) is converted with each chord kept over the right syllable
- **Hear it**: play a chord, or play the whole song with strumming patterns and tempo control
- **Tabs**: paste guitar tablature, edit it on a grid, and play it back
- **Section labels** (`Verse 2`, `[Chorus]`, `Bridge:`) with repeat counts (`Chorus x2` or `Chorus 2x`), suggestions while typing, spelling fixes ("Chours" → Chorus) and Indonesian names (`Reff`, `Bait`)
- **Export** to ChordPro (`.cho`), plain text, or a `.chordcraft` backup of your whole library; print a clean sheet
- **Web and desktop** (Windows, macOS) from the same code, works offline, light and dark themes
- **No account needed**; an optional free account is available

## Quick start

You need [Bun](https://bun.sh) 1.x. (Rust is only needed to build the desktop app.)

```sh
git clone https://github.com/Joshtri/chordcraft.git
cd chordcraft
bun install
bun run dev          # the app at http://localhost:1420
```

Other commands, run from the repository root:

| Command | What it does |
| --- | --- |
| `bun run test` | Run the tests |
| `bun run typecheck` | TypeScript check of every package |
| `bun run dev:site` | The landing page at http://localhost:5180 |
| `bun run dev:api` | The landing page plus the optional account API, with a local database |
| `bun run build` | Build the whole website (landing page + app) into `apps/site/dist` |

## How the repository is organised

```
apps/
├─ web/      The ChordCraft app: React + Vite, and the Tauri desktop shell (src-tauri/)
└─ site/     Landing page (English + Indonesian) and the optional account API (Cloudflare Pages + D1)
packages/
└─ core/     Chord logic with no UI: parsing, transposing, sections, tabs, import/export, chord shapes
docs/        Images and longer docs
```

Most chord-related contributions only touch `packages/core`, which has fast, plain unit tests.

## Contributing

Contributions of every size are welcome, including from people who don't write code: chord diagrams and section names live in plain [JSON files](packages/core/data/README.md) you can edit in the browser, plus translations and bug reports with a song that breaks the parser.

1. New to GitHub? Follow [your first contribution, step by step](docs/first-contribution.md): add a chord diagram from your browser in about 15 minutes.
2. Writing code? Read [CONTRIBUTING.md](CONTRIBUTING.md) (setup, commit style, pull requests).
3. Pick an issue labelled [`good first issue`](https://github.com/Joshtri/chordcraft/labels/good%20first%20issue), or open one to discuss your idea.
4. Be kind: we follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Contributors

Thanks to everyone who has helped build ChordCraft!

<a href="https://github.com/Joshtri/chordcraft/graphs/contributors"><img src="https://contrib.rocks/image?repo=Joshtri/chordcraft" alt="Contributors"></a>

## Roadmap

- [ ] Ukulele chord diagrams (data is already in chords-db), then bass and piano
- [ ] App interface in Indonesian and other languages
- [ ] Fuller ChordPro support (more directives, import and export round trip)
- [ ] Setlists, and PDF export
- [ ] Installable web app (PWA)
- [ ] `@chordcraft/core` as a documented npm package

Ideas and votes are welcome in [Discussions](https://github.com/Joshtri/chordcraft/discussions) and issues.

## Credits

Chord shapes come from [chords-db](https://github.com/tombatossals/chords-db) by tombatossals (MIT).

## License

[MIT](LICENSE) © Joshtri Lenggu and ChordCraft contributors
