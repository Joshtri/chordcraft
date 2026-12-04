// Loads the built package the way users would (ESM import and CommonJS require) and calls it.
import { createRequire } from 'node:module';

const esm = await import('../dist/index.js');
const cjs = createRequire(import.meta.url)('../dist/index.cjs');

for (const [kind, lib] of [['esm', esm], ['cjs', cjs]]) {
  const out = lib.transposeSource('[G]Morning [C]light [Bb/D]', 2);
  if (out !== '[A]Morning [D]light [C/E]') throw new Error(`${kind}: transposeSource gave ${out}`);
  if (!lib.isSectionLabel('Reff')) throw new Error(`${kind}: section data missing`);
  if (!lib.GUITAR_SHAPES.chords['Am7/G']) throw new Error(`${kind}: chord data missing`);
  console.log(`${kind}: ok`);
}
