/// <reference types="node" />
/**
 * Reads the hand-edited JSON files as plain text first, so a missing comma or quote gets a
 * readable message with the line number instead of a build error.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const FILES = ['guitar-chords.json', 'sections.json'];

/** Line and column of a character offset. */
function position(text: string, offset: number) {
  const before = text.slice(0, offset).split('\n');
  return { line: before.length, column: before[before.length - 1].length + 1 };
}

function problem(text: string): string | null {
  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const at = /position (\d+)/.exec(message);
    const where = at ? position(text, Number(at[1])) : null;
    const line = where ? text.split('\n')[where.line - 1] : '';
    const hints = [
      'Every chord line ends with a comma, except the last one in the list.',
      'Names and frets go in straight double quotes: "Am7/G", not “Am7/G” or \'Am7/G\'.',
      'Each { needs a matching }, and each [ a matching ].',
    ];
    return [
      where ? `There is a typo near line ${where.line}, column ${where.column} (or at the end of the line before it):` : 'There is a typo in the file:',
      where ? `    ${line.trim()}` : '',
      `(${message})`,
      'Common causes:',
      ...hints.map((h) => `  - ${h}`),
    ]
      .filter(Boolean)
      .join('\n');
  }
}

describe('data files are valid JSON', () => {
  it.each(FILES)('%s', (name) => {
    const text = readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8');
    expect(problem(text), `data/${name}`).toBeNull();
  });

  it('explains a missing comma with its line', () => {
    const broken = '{\n  "chords": {\n    "A/B": [{ "frets": "x2222x" }]\n    "D/E": [{ "frets": "0x0232" }]\n  }\n}';
    const message = problem(broken);
    expect(message).toMatch(/near line 4/);
    expect(message).toMatch(/ends with a comma/);
  });
});
