import type { ReactNode } from 'react';
import { parseLine } from '../lib/chords';

interface Props {
  line: string;
  /** Renders a chord; lets callers highlight one or attach a popover. */
  renderChord?: (chord: string, index: number) => ReactNode;
  chordClass?: string;
  textClass?: string;
  className?: string;
}

/** One lyric line with each chord sitting above the syllable it belongs to. */
export function SheetLine({ line, renderChord, chordClass = 'chord text-sm', textClass = 'body-7 text-fg', className = '' }: Props) {
  let chordIndex = 0;
  return (
    <div className={`flex flex-wrap items-end ${className}`}>
      {parseLine(line).map((seg, i) => {
        const index = seg.chord ? chordIndex++ : -1;
        return (
          <span key={i} className="inline-flex flex-col">
            <span className={`pr-2 ${chordClass}`}>{seg.chord ? (renderChord ? renderChord(seg.chord, index) : seg.chord) : ' '}</span>
            <span className={`whitespace-pre-wrap ${textClass}`}>{seg.text || ' '}</span>
          </span>
        );
      })}
    </div>
  );
}

/** Bracket source with chords coloured, like the app's editor. */
export function SourceLine({ line, chordClass = 'text-chord' }: { line: string; chordClass?: string }) {
  const parts = line.split(/(\[[^\]]+\])/g).filter(Boolean);
  return (
    <span className="whitespace-pre-wrap">
      {parts.map((part, i) =>
        part.startsWith('[') ? (
          <span key={i} className={chordClass}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </span>
  );
}
