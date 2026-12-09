# Song format

ChordCraft keeps song text in a simple format: put each chord in square brackets immediately before the word or syllable where it changes. The editor shows the chord above that point in the lyrics.

```text
[G]Morning [C]light is [D]calling
[Em]Footsteps find a [C]steady [G]road
```

The words inside the brackets are chord names. Common forms such as `Am`, `F#m7`, `Cadd9`, `G/B` and `Bb` are supported. Keep the brackets around the chord and put the lyric text after them. A chord can also sit at the start of a line:

```text
[Am]A new line starts here
```

## Sections

Put a section name on its own line. ChordCraft recognizes names such as `Intro`, `Verse`, `Chorus`, `Bridge`, `Interlude` and `Outro`, with optional numbering where it makes sense. You can write a section name with or without brackets:

```text
Verse 1
[G]First line of the verse

Reff
[C]A line in the chorus

Bait 2
[D]Indonesian for a verse
```

`Reff` is an alias for `Chorus`, and `Bait` is an alias for `Verse`. Section labels are not chords, so write them on their own line rather than attaching them to lyric text.

## Guitar tabs

You can keep standard six-string guitar tablature in the song text. Put the string lines together, one after another. ChordCraft displays the lines and can play six-string tabs from left to right; spacing sets the note timing.

```text
e|----0---|
B|----1---|
G|----0---|
D|----2---|
A|----3---|
E|--------|
```

Tabs with a different number of strings can still be kept as text, but only six-string tabs can be played. Technique marks are preserved when you paste a tab; editing a tab in the grid may not keep every mark.

## No-chord moments

`N.C.` means “no chord.” It is an instruction in the lyrics, not a guitar chord. Write it as plain text on its own line; do not wrap it in chord brackets.

```text
N.C.
Let the last note ring
```

## Paste from a chord site

ChordCraft can convert the common layout where a site puts a row of chords above the lyric line. Copy both rows together and paste them into the song editor:

```text
G       C
Morning light

Em             D
Footsteps find the road
```

The result uses bracket chords and keeps them aligned with the lyric columns:

```text
[G]Morning [C]light

[Em]Footsteps find [D]the road
```

If the pasted text already has bracket chords, leave those brackets in place. If a chord appears after the last word, keep the same spacing when you paste it; the chord stays at that column on the sheet.

## Quick checks

- Use square brackets around chord names: `[G]`, `[Am]`, `[D/F#]`.
- Put section labels on their own lines.
- Keep tab lines together so ChordCraft can recognize the tab block.
- Use plain `N.C.` text for a no-chord instruction.
- If a chord is highlighted as unrecognized, check its spelling and brackets.
