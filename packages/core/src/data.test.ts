/// <reference types="node" />
/**
 * Checks the hand-edited data in packages/core/data. When one of these fails after you edited a
 * data file, the message says which entry and why.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { parseChord } from './chord';
import { noteIndex } from './notes';
import { SECTION_TYPES } from './section';
import { GUITAR_SHAPES, parseFrets, ShapeEntryError, toChordShape, withCustomShapes } from './shapes/custom';
import { findShapes } from './shapes/lookup';
import type { ChordDb } from './shapes/types';

const db = JSON.parse(
  readFileSync(createRequire(import.meta.url).resolve('@tombatossals/chords-db/lib/guitar.json'), 'utf8'),
) as ChordDb;

/** Open strings in standard tuning as pitch classes, low E first. */
const OPEN = [4, 9, 2, 7, 11, 4];

/** Chord tones as semitones above the root, for the qualities the data file uses. */
const TONES: Record<string, number[]> = {
  '': [0, 4, 7], m: [0, 3, 7], '5': [0, 7],
  '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], mmaj7: [0, 3, 7, 11],
  '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], '9': [0, 2, 4, 7, 10], m9: [0, 2, 3, 7, 10], maj9: [0, 2, 4, 7, 11],
  add9: [0, 2, 4, 7], madd9: [0, 2, 3, 7], sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10],
  // worship charts write "2" for an added 9th, often with the third still played
  '2': [0, 2, 4, 7],
  dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug: [0, 4, 8],
};

const entries = Object.entries(GUITAR_SHAPES.chords).flatMap(([name, shapes]) =>
  shapes.map((shape, i) => ({ label: `${name} #${i + 1} (${shape.frets})`, name, shape })),
);

describe('data/guitar-chords.json', () => {
  it.each(entries)('$label reads as a chord shape', ({ name, shape }) => {
    expect(parseChord(name), `"${name}" is not a chord name ChordCraft can read`).not.toBeNull();
    expect(() => toChordShape(shape)).not.toThrow();
  });

  it.each(entries)('$label plays the notes of the chord', ({ name, shape }) => {
    const chord = parseChord(name)!;
    const sounding = parseFrets(shape.frets).flatMap((fret, i) => (fret < 0 ? [] : [(OPEN[i] + fret) % 12]));
    const root = noteIndex(chord.root);
    expect(sounding.length, 'play at least three strings').toBeGreaterThanOrEqual(3);
    expect(sounding, `the root note ${chord.root} is not played`).toContain(root);
    if (chord.bass) {
      expect(sounding[0], `the lowest note should be the bass note ${chord.bass}`).toBe(noteIndex(chord.bass));
    }
    const tones = TONES[chord.quality];
    if (!tones) return; // quality not listed above: only the root and bass are checked
    const allowed = new Set(tones.map((t) => (root + t) % 12));
    if (chord.bass) allowed.add(noteIndex(chord.bass));
    const wrong = sounding.filter((pc) => !allowed.has(pc));
    expect(wrong, `${name} has notes that are not in the chord`).toEqual([]);
  });

  it('lists each chord name once', () => {
    const seen = new Map<string, string>();
    for (const name of Object.keys(GUITAR_SHAPES.chords)) {
      const c = parseChord(name)!;
      const key = `${noteIndex(c.root)}|${c.quality}|${c.bass ? noteIndex(c.bass) : ''}`;
      expect(seen.get(key), `${name} and ${seen.get(key)} are the same chord; put both shapes under one name`).toBeUndefined();
      seen.set(key, name);
    }
  });
});

describe('custom chord shapes', () => {
  const merged = () => withCustomShapes(db);

  it('reads fret strings, including frets above 9', () => {
    expect(parseFrets('x32010')).toEqual([-1, 3, 2, 0, 1, 0]);
    expect(parseFrets('x 10 12 12 11 x')).toEqual([-1, 10, 12, 12, 11, -1]);
    expect(parseFrets('x-10-12-12-11-x')).toEqual([-1, 10, 12, 12, 11, -1]);
    expect(() => parseFrets('x3201')).toThrow(ShapeEntryError);
    expect(() => parseFrets('x3201q')).toThrow(ShapeEntryError);
  });

  it('turns entries into diagram shapes with base fret and barres', () => {
    expect(toChordShape({ frets: 'x32010', fingers: '032010' })).toEqual({
      frets: [-1, 3, 2, 0, 1, 0],
      fingers: [0, 3, 2, 0, 1, 0],
      barres: [],
      baseFret: 1,
    });
    expect(toChordShape({ frets: 'x6444x', fingers: '031110' })).toEqual({
      frets: [-1, 3, 1, 1, 1, -1],
      fingers: [0, 3, 1, 1, 1, 0],
      barres: [1],
      baseFret: 4,
    });
    expect(() => toChordShape({ frets: 'x32010', fingers: '132010' })).toThrow(/open or muted/);
  });

  it('gives slash chords from the data file their own diagram', () => {
    expect(findShapes(db, 'Am7/G').exact).toBe(false);
    const am7g = findShapes(merged(), 'Am7/G');
    expect(am7g).toMatchObject({ exact: true, shownAs: 'Am7/G' });
    expect(am7g.shapes[0].frets).toEqual([3, 0, 2, 0, 1, 0]);
    // enharmonic spelling finds the same entry
    expect(findShapes(merged(), 'A#/D').exact).toBe(true);
  });

  it('keeps chords-db shapes first and leaves the original untouched', () => {
    expect(findShapes(merged(), 'C').shapes[0]).toEqual(findShapes(db, 'C').shapes[0]);
    const before = JSON.stringify(db.chords.C.find((e) => e.suffix === 'major'));
    withCustomShapes(db, { chords: { C: [{ frets: 'x35553' }] } });
    expect(JSON.stringify(db.chords.C.find((e) => e.suffix === 'major'))).toBe(before);
    const extra = withCustomShapes(db, { chords: { C: [{ frets: 'x35553' }] } });
    expect(findShapes(extra, 'C').shapes.length).toBe(findShapes(db, 'C').shapes.length + 1);
  });

  it('can add chords whose quality chords-db has no name for', () => {
    const extra = withCustomShapes(db, { chords: { Cm7add11: [{ frets: 'x31331' }] } });
    expect(findShapes(extra, 'Cm7add11')).toMatchObject({ exact: true, shownAs: 'Cm7add11' });
  });
});

describe('data/sections.json', () => {
  it('has a name and a description for every section', () => {
    for (const s of SECTION_TYPES) {
      expect(s.name.trim(), 'a section has an empty name').not.toBe('');
      expect(s.description.trim(), `${s.name} needs a description`).not.toBe('');
    }
  });

  it('uses each name or alias for one section only', () => {
    const owner = new Map<string, string>();
    for (const s of SECTION_TYPES) {
      for (const term of [s.name, ...s.aliases]) {
        const key = term.toLowerCase().replace(/[-\s]/g, '');
        expect(owner.get(key), `"${term}" is listed under both ${owner.get(key)} and ${s.name}`).toBeUndefined();
        owner.set(key, s.name);
      }
    }
  });
});
