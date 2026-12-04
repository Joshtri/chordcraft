import { ArrowDown, ArrowRight, ArrowUp, CursorClick, Play } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useCopy } from '../i18n';
import { chordsOf, shapeFor, toSpacedLines, transposeChord } from '../lib/chords';
import { strum } from '../lib/pluck';
import { card, delay } from '../lib/ui';
import { ChordDiagram } from './ChordDiagram';
import { Section, SectionHeader } from './Section';
import { SourceLine } from './SheetLine';

/** Chords above lyrics turning into bracket chords. */
function PasteVisual({ line }: { line: string }) {
  const spaced = toSpacedLines(line);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 font-mono text-xs">
      <div className="overflow-x-auto rounded-lg bg-raised p-3 outline-1 -outline-offset-1 outline-line">
        <div className="whitespace-pre text-chord">{spaced.chords}</div>
        <div className="whitespace-pre text-fg">{spaced.lyric}</div>
      </div>
      <ArrowDown size={14} aria-hidden className="ml-3 text-fg-muted" />
      <div className="overflow-x-auto rounded-lg bg-raised p-3 text-fg outline-1 -outline-offset-1 outline-line">
        <SourceLine line={line} />
      </div>
    </div>
  );
}

/** A chord picked on the sheet with its variations below. */
function FixVisual() {
  return (
    <div className="flex flex-col items-start gap-4" aria-hidden>
      <span className="relative">
        <span className="rounded-md bg-accent-soft px-2 py-1 chord text-lg">C</span>
        <CursorClick size={20} weight="fill" className="absolute -right-4 -bottom-4 text-fg" />
      </span>
      <span className="mt-2 flex flex-wrap gap-2">
        {['C', 'Cmaj7', 'Cadd9'].map((chord, i) => (
          <span
            key={chord}
            className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold outline-1 -outline-offset-1 ${i === 2 ? 'bg-accent-soft text-chord outline-chord' : 'bg-raised text-fg-muted outline-line'}`}
          >
            {chord}
          </span>
        ))}
      </span>
    </div>
  );
}

/** The same chords in G and two semitones up. */
function TransposeVisual({ line }: { line: string }) {
  const chords = chordsOf(line);
  const row = (steps: number) => (
    <span className="flex gap-4">
      {chords.map((ch, i) => (
        <span key={i} className="w-10 chord text-lg">
          {transposeChord(ch, steps)}
        </span>
      ))}
    </span>
  );
  return (
    <div className="flex flex-col items-start gap-2">
      {row(0)}
      <span className="flex items-center gap-2 caption-4 text-fg-muted">
        G <ArrowRight size={12} aria-hidden /> A
      </span>
      {row(2)}
    </div>
  );
}

function ShapesVisual({ playLabel }: { playLabel: string }) {
  const shape = shapeFor('G');
  return (
    <div className="flex items-center gap-6">
      <ChordDiagram shape={shape} name="G" className="h-28 w-auto" />
      <button type="button" onClick={() => strum(shape)} aria-label={`${playLabel} G`} title={playLabel} className="btn-primary size-12 rounded-full">
        <Play size={16} weight="fill" aria-hidden />
      </button>
    </div>
  );
}

const POP = 'D-DU-UDU';

/** The Pop pattern with a highlight that moves along while it is on screen. */
function StrumVisual({ name, label }: { name: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setCurrent((i) => (i + 1) % POP.length), 326);
    });
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div ref={ref} className="flex flex-col items-start gap-2">
      <span className="caption-4 text-fg-muted">{name}</span>
      <span role="img" aria-label={label} className="flex gap-1">
        {[...POP].map((stroke, i) => (
          <span
            key={i}
            aria-hidden
            className={`grid h-10 w-8 place-items-center rounded-md transition-colors duration-200 ease-brand ${
              i === current ? 'bg-accent text-on-accent' : i % 2 === 0 ? 'text-fg' : 'text-fg-muted'
            }`}
          >
            {stroke === 'D' ? <ArrowDown size={16} weight="bold" /> : stroke === 'U' ? <ArrowUp size={16} weight="bold" /> : '·'}
          </span>
        ))}
      </span>
      <span aria-hidden className="flex gap-1 caption-5 text-fg-muted">
        {['1', '&', '2', '&', '3', '&', '4', '&'].map((beat, i) => (
          <span key={i} className="w-8 text-center">
            {beat}
          </span>
        ))}
      </span>
    </div>
  );
}

/** Bento: the two features with the most to show get the wide cells. */
const SPAN: Record<string, string> = {
  paste: 'lg:col-span-4',
  fix: 'lg:col-span-2',
  transpose: 'lg:col-span-2',
  shapes: 'lg:col-span-2',
  strum: 'lg:col-span-2',
};

export function Features() {
  const { c } = useCopy();
  const f = c.features;
  const songLine = c.mock.song[1];
  const visuals: Record<string, ReactNode> = {
    paste: <PasteVisual line={songLine} />,
    fix: <FixVisual />,
    transpose: <TransposeVisual line={songLine} />,
    shapes: <ShapesVisual playLabel={c.mock.play} />,
    strum: <StrumVisual name={f.strumName} label={f.strumLabel} />,
  };

  return (
    <Section id="features" labelledBy="features-title">
      <SectionHeader id="features-title" label={c.nav.features} title={f.title} sub={f.sub} />

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {f.items.map((item, i) => (
          <li key={item.id} data-reveal style={delay((i % 3) * 80)} className={`${card} flex flex-col gap-8 p-6 sm:p-8 ${SPAN[item.id]} ${item.id === 'paste' ? 'sm:col-span-2' : ''}`}>
            <div className="flex min-h-40 items-center">{visuals[item.id]}</div>
            <div className="mt-auto flex flex-col gap-2">
              <h3 className="heading-6 text-fg">{item.title}</h3>
              <p className="max-w-md body-6 text-fg-muted">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>

      <div data-reveal className="mt-8 flex flex-wrap items-center gap-2">
        <span className="mr-2 caption-3 text-fg-muted">{f.alsoTitle}</span>
        {f.also.map((item) => (
          <span key={item} className="rounded-full bg-surface px-3 py-1 caption-1 text-fg outline-1 -outline-offset-1 outline-line">
            {item}
          </span>
        ))}
      </div>
    </Section>
  );
}
