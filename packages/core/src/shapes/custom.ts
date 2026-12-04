import guitarData from '../../data/guitar-chords.json';
import { parseChord } from '../chord';
import { dbKeyFor, dbSuffixFor } from './lookup';
import type { ChordDb, ChordShape } from './types';

/**
 * Extra chord shapes written the way guitarists write them, kept in data/guitar-chords.json
 * so people can add diagrams without touching code. See data/README.md.
 */

/** One shape as written in the data file. */
export interface ShapeEntry {
  /** Low E to high e: "x32010", or "x 10 12 12 11 x" when a fret is 10 or higher. */
  frets: string;
  /** Low E to high e, 1 index … 4 pinky, 0 none: "032010". */
  fingers?: string;
}

export interface ShapeData {
  chords: Record<string, ShapeEntry[]>;
}

/** The extra guitar shapes that ship with ChordCraft. */
export const GUITAR_SHAPES: ShapeData = guitarData;

export class ShapeEntryError extends Error {}

/** Reads "x32010" or "x 10 12 12 11 x" into absolute frets (-1 muted, 0 open). */
export function parseFrets(text: string): number[] {
  const t = text.trim();
  const tokens = /[\s-]/.test(t) ? t.split(/[\s-]+/) : [...t];
  if (tokens.length !== 6) throw new ShapeEntryError(`"${text}" needs 6 strings, low E to high e.`);
  return tokens.map((token) => {
    if (/^[xX]$/.test(token)) return -1;
    if (!/^\d{1,2}$/.test(token) || Number(token) > 24) throw new ShapeEntryError(`"${token}" in "${text}" is not a fret.`);
    return Number(token);
  });
}

/** Turns a data file entry into a chords-db shape (frets relative to baseFret, barres found from the fingers). */
export function toChordShape(entry: ShapeEntry): ChordShape {
  const abs = parseFrets(entry.frets);
  const fingers = entry.fingers ? [...entry.fingers].map(Number) : abs.map(() => 0);
  if (fingers.length !== 6 || fingers.some((f) => !(f >= 0 && f <= 4))) {
    throw new ShapeEntryError(`Fingers "${entry.fingers}" need 6 digits from 0 to 4.`);
  }
  abs.forEach((fret, i) => {
    if (fret <= 0 && fingers[i] !== 0) throw new ShapeEntryError(`"${entry.frets}": string ${i + 1} is open or muted but has finger ${fingers[i]}.`);
  });

  const played = abs.filter((f) => f > 0);
  const baseFret = played.length && Math.max(...played) > 4 ? Math.min(...played) : 1;
  const frets = abs.map((f) => (f <= 0 ? f : f - baseFret + 1));

  // a finger pressing two or more strings at the same fret is a barre
  const barres = new Set<number>();
  for (let finger = 1; finger <= 4; finger++) {
    const at = frets.filter((_, i) => fingers[i] === finger);
    if (at.length > 1 && at.every((f) => f === at[0])) barres.add(at[0]);
  }
  return { frets, fingers, barres: [...barres], baseFret };
}

/**
 * Returns a copy of `db` with the extra shapes added. Shapes for chords that chords-db already
 * has are added after its own; new chords (like most slash chords) get an entry of their own.
 */
export function withCustomShapes(db: ChordDb, data: ShapeData = GUITAR_SHAPES): ChordDb {
  const chords: ChordDb['chords'] = Object.fromEntries(
    Object.entries(db.chords).map(([key, entries]) => [key, entries.map((e) => ({ ...e, positions: [...e.positions] }))]),
  );
  for (const [name, entries] of Object.entries(data.chords)) {
    const chord = parseChord(name);
    const key = chord && dbKeyFor(chord.root);
    if (!chord || !key) throw new ShapeEntryError(`"${name}" is not a chord name ChordCraft can read.`);
    const suffix = dbSuffixFor(chord);
    const list = (chords[key] ??= []);
    let entry = list.find((e) => e.suffix === suffix);
    if (!entry) list.push((entry = { key, suffix, positions: [] }));
    entry.positions.push(...entries.map(toChordShape));
  }
  return { ...db, chords };
}
