import sectionData from '../data/sections.json';

/**
 * Song sections ("Verse 1", "Chorus", "Reff" …). A line holding only a section
 * name becomes a label on the chord sheet. This list also feeds the editor's
 * suggestions, so musicians can find a name without knowing it beforehand.
 */

export interface SectionType {
  name: string;
  /** Other names people write for the same part, incl. Indonesian ones. */
  aliases: string[];
  /** Plain-language explanation shown in suggestions. */
  description: string;
  /** Usually numbered: Verse 1, Verse 2 … */
  numbered?: boolean;
}

/** Section types, from data/sections.json so they can be edited without touching code. */
export const SECTION_TYPES: SectionType[] = sectionData.sections;

/** Every accepted spelling, with the section type it belongs to. */
export const SECTION_TERMS: { term: string; type: SectionType }[] = SECTION_TYPES.flatMap((type) =>
  [type.name, ...type.aliases].map((term) => ({ term, type })),
);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const termPattern = (t: string) => escape(t.toLowerCase()).replace(/[-\s]+/g, '[-\\s]?');
const NAMES = SECTION_TERMS.map(({ term }) => termPattern(term))
  .sort((a, b) => b.length - a.length)
  .join('|');

const REPEAT_COUNT = String.raw`(?:x\d+|\d+x)`;
const SECTION_RE = new RegExp(
  String.raw`^\s*[\[({]?\s*((?:${NAMES})(?:\s*\d+)?)\s*[\])}:]?\s*(\(?${REPEAT_COUNT}\)?)?\s*import sectionData from '../data/sections.json';

/**
 * Song sections ("Verse 1", "Chorus", "Reff" …). A line holding only a section
 * name becomes a label on the chord sheet. This list also feeds the editor's
 * suggestions, so musicians can find a name without knowing it beforehand.
 */

export interface SectionType {
  name: string;
  /** Other names people write for the same part, incl. Indonesian ones. */
  aliases: string[];
  /** Plain-language explanation shown in suggestions. */
  description: string;
  /** Usually numbered: Verse 1, Verse 2 … */
  numbered?: boolean;
}

/** Section types, from data/sections.json so they can be edited without touching code. */
export const SECTION_TYPES: SectionType[] = sectionData.sections;

/** Every accepted spelling, with the section type it belongs to. */
export const SECTION_TERMS: { term: string; type: SectionType }[] = SECTION_TYPES.flatMap((type) =>
  [type.name, ...type.aliases].map((term) => ({ term, type })),
);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const termPattern = (t: string) => escape(t.toLowerCase()).replace(/[-\s]+/g, '[-\\s]?');
const NAMES = SECTION_TERMS.map(({ term }) => termPattern(term))
  .sort((a, b) => b.length - a.length)
  .join('|');

,
  'i',
);

/** "Chorus", "[Verse 2]", "Bridge:", "Reff" … on a line of its own. */
export function isSectionLabel(line: string): boolean {
  return SECTION_RE.test(line);
}

export function normalizeSectionLabel(line: string): string {
  const section = SECTION_RE.exec(line);
  if (section) {
    const [, label, repeat] = section;
    return repeat ? `${label} ${repeat}` : label;
  }

  return line
    .trim()
    .replace(/^[[({]\s*/, '')
    .replace(/\s*[\])}:]$/, '')
    .replace(/\s*[\])}:]\s*(\(?x\d+\)?)$/i, ' $1');
}

/** Label to insert for a section type, e.g. "Verse 3" when the song already has two verses. */
export function sectionLabelFor(type: SectionType, source: string): string {
  if (!type.numbered) return type.name;
  const terms = [type.name, ...type.aliases].map(termPattern).join('|');
  const re = new RegExp(`^\\s*[\\[({]?\\s*(?:${terms})\\s*(\\d+)?`, 'i');
  let count = 0;
  let highest = 0;
  for (const line of source.split('\n')) {
    const section = SECTION_RE.exec(line);
    if (!section) continue;
    const m = re.exec(section[1]);
    if (!m) continue;
    count++;
    highest = Math.max(highest, Number(m[1] ?? 0));
  }
  return `${type.name} ${Math.max(count, highest) + 1}`;
}

/** Edit distance where swapping two neighbouring letters counts as one typo. */
function typoDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

export interface SectionSuggestion {
  /** Offsets of the misspelled word inside the line. */
  from: number;
  to: number;
  replacement: string;
  type: SectionType;
}

const CANDIDATE_RE = /^(\s*[[({]?\s*)([A-Za-z][A-Za-z-]*(?: [A-Za-z][A-Za-z-]*)?)(\s*\d*\s*[\])}:]?\s*)$/;
const squash = (s: string) => s.toLowerCase().replace(/[-\s]/g, '');

/**
 * For a line that looks like a misspelled section name ("Chours", "[Brigde]",
 * "Vers 2"), returns the likely intended name. Null for anything else.
 */
export function suggestSectionName(line: string): SectionSuggestion | null {
  if (isSectionLabel(line)) return null;
  const m = CANDIDATE_RE.exec(line);
  if (!m) return null;
  const word = squash(m[2]);
  if (word.length < 3) return null;

  let best: { term: string; type: SectionType; dist: number } | null = null;
  for (const { term, type } of SECTION_TERMS) {
    const t = squash(term);
    if (t[0] !== word[0]) continue; // typos rarely change the first letter
    const dist = typoDistance(word, t);
    if (!best || dist < best.dist) best = { term, type, dist };
  }
  if (!best) return null;
  const allowed = word.length <= 4 ? 1 : 2;
  if (best.dist === 0 || best.dist > allowed) return null;
  return { from: m[1].length, to: m[1].length + m[2].length, replacement: best.term, type: best.type };
}
