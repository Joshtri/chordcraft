// Just enough chord logic for the editor preview on the landing page.
// The real parser lives in the app (packages/core/src/sheet.ts).

const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const ALIASES: Record<string, number> = { Db: 1, 'D#': 3, Gb: 6, 'G#': 8, 'A#': 10 };

const noteIndex = (note: string) => (NOTES.includes(note) ? NOTES.indexOf(note) : ALIASES[note]);

function transposeNote(note: string, steps: number) {
  const i = noteIndex(note);
  return i === undefined ? note : NOTES[(((i + steps) % 12) + 12) % 12];
}

/** "G/B" up 2 → "A/C#". Unknown text is left alone. */
export function transposeChord(chord: string, steps: number) {
  if (!steps) return chord;
  return chord.replace(/[A-G][#b]?/g, (note) => transposeNote(note, steps));
}

export const rootIndex = (chord: string) => noteIndex(chord.match(/^[A-G][#b]?/)?.[0] ?? 'C') ?? 0;

export interface Segment {
  chord: string | null;
  text: string;
}

/** "[G]Hello [C]world" → [{chord: G, text: "Hello "}, {chord: C, text: "world"}] */
export function parseLine(line: string): Segment[] {
  const segments: Segment[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  let chord: string | null = null;
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m.index > last || chord !== null) segments.push({ chord, text: line.slice(last, m.index) });
    chord = m[1];
    last = m.index + m[0].length;
  }
  segments.push({ chord, text: line.slice(last) });
  return segments.filter((s) => s.chord !== null || s.text !== '');
}

/** The old way: chords on their own line, lined up with spaces. */
export function toSpacedLines(line: string) {
  let chords = '';
  let lyric = '';
  for (const s of parseLine(line)) {
    if (s.chord) chords = chords.padEnd(lyric.length) + s.chord;
    lyric += s.text;
  }
  return { chords, lyric };
}

/** A line with no chords is a section label ("Verse 1", "Reff"). */
export const isSectionLabel = (line: string) => line !== '' && !line.includes('[');

/**
 * Major chord shapes for all 12 roots, low E string first.
 * -1 = muted, 0 = open. Barre shapes start at their first fret.
 */
export const MAJOR_SHAPES: number[][] = [
  [-1, 3, 2, 0, 1, 0], // C
  [-1, 4, 6, 6, 6, 4], // C#
  [-1, -1, 0, 2, 3, 2], // D
  [-1, 6, 8, 8, 8, 6], // Eb
  [0, 2, 2, 1, 0, 0], // E
  [1, 3, 3, 2, 1, 1], // F
  [2, 4, 4, 3, 2, 2], // F#
  [3, 2, 0, 0, 0, 3], // G
  [4, 6, 6, 5, 4, 4], // Ab
  [-1, 0, 2, 2, 2, 0], // A
  [-1, 1, 3, 3, 3, 1], // Bb
  [-1, 2, 4, 4, 4, 2], // B
];

/** Minor chord shapes for all 12 roots, same layout as MAJOR_SHAPES. */
export const MINOR_SHAPES: number[][] = [
  [-1, 3, 5, 5, 4, 3], // Cm
  [-1, 4, 6, 6, 5, 4], // C#m
  [-1, -1, 0, 2, 3, 1], // Dm
  [-1, 6, 8, 8, 7, 6], // Ebm
  [0, 2, 2, 0, 0, 0], // Em
  [1, 3, 3, 1, 1, 1], // Fm
  [2, 4, 4, 2, 2, 2], // F#m
  [3, 5, 5, 3, 3, 3], // Gm
  [4, 6, 6, 4, 4, 4], // Abm
  [-1, 0, 2, 2, 1, 0], // Am
  [-1, 1, 3, 3, 2, 1], // Bbm
  [-1, 2, 4, 4, 3, 2], // Bm
];

/** A playable shape for any chord name, using its major or minor triad. Good enough to hear and see. */
export function shapeFor(chord: string) {
  const minor = /^[A-G][#b]?m(?!aj)/.test(chord);
  return (minor ? MINOR_SHAPES : MAJOR_SHAPES)[rootIndex(chord)];
}

/** The chords of a bracket line, in order. */
export const chordsOf = (line: string) => parseLine(line).flatMap((s) => (s.chord ? [s.chord] : []));

/** Removes the brackets: what a screen reader should hear. */
export const plainText = (line: string) => line.replace(/\[[^\]]+\]/g, '');

/** Transposes every bracketed chord in a line; section labels pass through. */
export const transposeLine = (line: string, steps: number) =>
  steps ? line.replace(/\[([^\]]+)\]/g, (_, chord: string) => `[${transposeChord(chord, steps)}]`) : line;
