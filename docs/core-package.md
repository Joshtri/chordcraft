# @chordcraft/core as an npm package

Status: **built and checked in CI, not published.** `packages/core/package.json` keeps `"private": true` so it can't be published by accident.

## Why publish it

ChordCraft's chord logic is useful outside the app: a church slide tool, a songbook generator, a Discord bot that transposes chords. A small, well-tested package also gives programmers a clear place to contribute.

Honest expectations: [ChordSheetJS](https://github.com/martijnversluis/ChordSheetJS) is the established, broader chord sheet library (full ChordPro, many formatters). `@chordcraft/core` should not try to replace it. Its niche is what ChordCraft does differently:

- the forgiving `[G]bracket` source format with section labels, including Indonesian names and typo suggestions,
- converting "chords above lyrics" text copied from chord sites, keeping every chord over its syllable,
- guitar tab parsing with timing, and strumming patterns,
- chord diagram lookup with explained fallbacks, plus musician-editable shape data.

## Public API (0.x)

Everything is exported from the package root:

| Area | Exports |
| --- | --- |
| Notes and chords | `parseChord`, `isChord`, `formatChord`, `transposeChord`, `transposeNote`, `transposeKey`, `noteIndex`, `KEYS`, `SHARPS`, `FLATS` |
| Sheets | `parseSheet`, `transposeSource`, `collectChords`, `chordSequence`, `playItems`, `toTwoLineText`, `replaceChordAt`, `removeChordAt` |
| Sections | `SECTION_TYPES`, `isSectionLabel`, `normalizeSectionLabel`, `sectionLabelFor`, `suggestSectionName` |
| Import / export | `importChordSheet`, `isChordsAboveLyrics`, `hasBracketChords`, `toChordPro`, `toPlainText`, `parseChordSheetFile`, `toProjectFile`, `parseProjectFile` |
| Tabs and strumming | `parseTab`, `isTabLine`, tab grid helpers, `STRUM_PATTERNS`, `strumPattern`, `strokeAt` |
| Chord shapes | `findShapes`, `withCustomShapes`, `GUITAR_SHAPES`, `parseFrets`, `toChordShape`, `shapePitches`, `chordPitches`, `soundingPitches`, `pitchNames` |
| Songs | `Song`, `SongData`, `createSong`, `clampCapo` |

The raw data is also available as `@chordcraft/core/data/guitar-chords.json` and `@chordcraft/core/data/sections.json`.

Before 1.0, review this list: some exports (tab grid editing helpers, `playItems`, project files) exist for the app and may move to an `/app` subpath or become internal.

### Chord shape data

The package does not bundle chords-db (about 900 KB). Callers load it themselves and pass it in:

```ts
import guitar from '@tombatossals/chords-db/lib/guitar.json' with { type: 'json' };
import { findShapes, withCustomShapes } from '@chordcraft/core';

const db = withCustomShapes(guitar); // adds ChordCraft's extra shapes
findShapes(db, 'Am7/G'); // { shownAs: 'Am7/G', exact: true, shapes: [...] }
```

## How it is built

- `tsdown` (`packages/core/tsdown.config.ts`) bundles `src/index.ts` into `dist/index.js` (ESM) and `dist/index.cjs` (CommonJS), each with its own declarations (`.d.ts`, `.d.cts`) and source maps. The JSON data is inlined. No runtime dependencies.
- `exports` has a custom `chordcraft-source` condition that points to `src/index.ts`. `apps/web` turns it on (`customConditions` in its tsconfig, `resolve.conditions` in its Vite config), so the app and its contributors never need to build the package first. Other consumers ignore the condition and get `dist/`.
- `bun run check:package` (also in CI) builds, then runs [publint](https://publint.dev), [arethetypeswrong](https://arethetypeswrong.github.io) (node16 CJS + ESM, bundler) and `scripts/smoke.mjs`, which imports and requires the build and calls it.

## Releasing (maintainer decisions)

1. **Name.** `@chordcraft/core` needs the `chordcraft` npm organisation (free to create, if the name is still available). The unscoped fallback `chordcraft-core` was also free on 2026-12-04.
2. **Versioning.** Start at `0.1.0`. Consider [Changesets](https://github.com/changesets/changesets) once outside contributors touch the package, so each PR records its own changelog entry.
3. **Publish from CI with provenance**, not from a laptop: a workflow on tagged releases that runs `check:package` and then `npm publish --provenance --access public`, with an npm automation token stored as a repository secret.
4. Remove `"private": true` only in the release PR.
