import guitarJsonUrl from '@tombatossals/chords-db/lib/guitar.json?url';
import { withCustomShapes, type ChordDb } from '@chordcraft/core';

let pending: Promise<ChordDb> | null = null;

/**
 * Loads the chord shape dataset (~900 KB) on first use, so it is not part of
 * the app's startup bundle, and adds ChordCraft's own shapes (packages/core/data).
 */
export function loadChordDb(): Promise<ChordDb> {
  pending ??= fetch(guitarJsonUrl)
    .then((r) => {
      if (!r.ok) throw new Error(`Could not load chord shapes (${r.status})`);
      return r.json() as Promise<ChordDb>;
    })
    .then((db) => withCustomShapes(db))
    .catch((err) => {
      pending = null; // allow a retry
      throw err;
    });
  return pending;
}
