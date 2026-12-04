# ChordCraft data

These files hold musical knowledge that you can edit **without knowing how to code**. You can even edit them in your browser on GitHub (open the file, click the pencil icon, then "Propose changes").

| File | What it holds |
| --- | --- |
| [`guitar-chords.json`](guitar-chords.json) | Extra guitar chord diagrams, added on top of [chords-db](https://github.com/tombatossals/chords-db) |
| [`sections.json`](sections.json) | Song section names (Verse, Chorus …) and what people call them in other languages |

After a change, the automatic checks on your pull request test every entry. If something is off, the check tells you which entry and why, in plain words.

## Adding a chord diagram

Most chords already come from chords-db. Add one here when ChordCraft says *"No diagram for … yet"* or shows a simpler chord instead (common for slash chords like `Am7/G`).

```json
"Am7/G": [{ "frets": "302010", "fingers": "302010" }],
```

- **The name** is written the way it appears in songs: `Am7/G`, `Cadd9/E`, `Bb/D`. `A#` and `Bb` count as the same chord.
- **`frets`** lists the six strings from the **low E string (thickest) to the high e string (thinnest)**:
  `x` = don't play the string, `0` = open string, a number = the fret to press.
  When a fret is 10 or higher, put spaces between the strings: `"x 10 12 12 11 x"`.
- **`fingers`** (optional) says which finger presses each string, in the same order: `1` index, `2` middle, `3` ring, `4` pinky, `0` for open or muted strings. When one finger presses several strings at the same fret, ChordCraft draws it as a barre.
- You can give **more than one way** to play a chord: `"G/A": [{ ... }, { ... }]`.
- Keep the chords in **alphabetical order** to make the list easy to scan.

The checks make sure that:

- the root note of the chord is played,
- for a slash chord, the lowest note is the bass note (the `G` in `Am7/G`),
- every note belongs to the chord,
- at least three strings are played, and open or muted strings have no finger.

> Found a diagram from chords-db that is **wrong**? Please report it in a [chord request](https://github.com/Joshtri/chordcraft/issues/new?template=chord_request.yml) so it can be fixed upstream too.

## Adding a section name

Each section has an English `name`, other names people write (`aliases`), and a one-sentence `description` shown while typing:

```json
{
  "name": "Chorus",
  "aliases": ["Reff", "Ref", "Refrain", "Hook"],
  "description": "The main part that repeats with the same words, usually the most memorable."
}
```

To teach ChordCraft a word from your language, add it to `aliases` of the right section. Upper and lower case don't matter, and the check makes sure a word is used for one section only. `"numbered": true` means songs usually number it (Verse 1, Verse 2).

## Your editor can help

Both files point to a schema (`"$schema"` on the first line), so editors like VS Code underline mistakes and explain each field while you type.
