# @chordcraft/core

The chord logic behind ChordCraft, with no UI, storage or platform code:

| Module | What it does |
| --- | --- |
| `notes`, `chord` | Read chord names (`G`, `Bbm7`, `C/E`, `F#7#9` …), transpose them, keep flat or sharp spelling |
| `sheet` | Parse the `[G]lyrics` source into lines and chord positions, transpose a whole song, list its chords |
| `section` | Recognise section labels (`Verse 2`, `[Chorus]`, `Reff`, `Bait` …) and suggest fixes for typos |
| `ugImport` | Turn "chords above lyrics" text (as copied from chord sites) into the bracket format |
| `tab`, `strum` | Read guitar tablature with timing, strumming patterns |
| `export/*` | ChordPro and plain-text export/import, `.chordcraft` project files |
| `shapes/*` | Pick chord diagrams from [chords-db](https://github.com/tombatossals/chords-db) data plus ChordCraft's own shapes (`withCustomShapes`), MIDI pitches of a shape |

Hand-editable data (extra chord diagrams, section names) lives in [`data/`](data/README.md) and is checked by tests.

The chords-db shape data is not bundled: callers pass a chords-db `ChordDb` object to `findShapes` and friends.

```ts
import { parseSheet, transposeSource } from '@chordcraft/core';

transposeSource('[G]Morning [C]light', 2); // "[A]Morning [D]light"
```

This package is internal to the monorepo for now (`private: true`) and is not published to npm.

## Commands

```sh
bun run test        # Vitest
bun run typecheck
```
