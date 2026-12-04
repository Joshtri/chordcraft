import { Minus, Play, Plus } from '@phosphor-icons/react';
import { useCopy } from '../i18n';
import { isSectionLabel, shapeFor, transposeChord, transposeLine } from '../lib/chords';
import { strum } from '../lib/pluck';
import { ChordDiagram } from './ChordDiagram';
import { SheetLine, SourceLine } from './SheetLine';

/** The chord that shows its popover: the D on the last line, so it opens into empty space. */
const POPOVER_LINE = 6;
const POPOVER_CHORD = 1;
const VARIATIONS = ['', 'maj7', 'add9', 'sus2'];

const iconButton =
  'grid size-8 place-items-center rounded-md text-fg transition-[background-color,transform] duration-300 ease-brand hover:bg-surface-2 active:scale-[0.96]';
const paneLabel = 'mb-4 caption-3 tracking-wide text-fg-muted uppercase';

interface Props {
  steps: number;
  onShift: (by: number) => void;
}

/** A working miniature of the app: bracket source on the left, the sheet on the right. */
export function EditorMock({ steps, onShift }: Props) {
  const { c, t } = useCopy();
  const song = c.mock.song.map((line) => (isSectionLabel(line) ? line : transposeLine(line, steps)));
  const popoverChord = transposeChord('D', steps);

  return (
    <figure
      aria-label={c.mock.label}
      // radius: 8px when the frame's padding is 16px (24 − 16), free above that
      className="overflow-hidden rounded-lg bg-raised text-left text-fg shadow-[0_24px_48px_-24px_oklch(0_0_0/0.25)] outline-1 -outline-offset-1 outline-line sm:rounded-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden gap-2 sm:flex" aria-hidden>
            <span className="size-3 rounded-full bg-surface-2" />
            <span className="size-3 rounded-full bg-surface-2" />
            <span className="size-3 rounded-full bg-surface-2" />
          </span>
          <span className="truncate title-4">{c.mock.title}</span>
        </div>
        <div className="flex items-center gap-3 caption-5 text-fg-muted">
          <span>
            {c.hero.key} <span className="font-mono text-sm font-semibold text-fg">{transposeChord('G', steps)}</span>
          </span>
          <span className="hidden sm:inline">
            {c.hero.capo} <span className="font-mono text-sm font-semibold text-fg">0</span>
          </span>
          <div role="group" aria-label={t('hero.key')} className="flex items-center gap-0.5 rounded-lg bg-surface p-0.5 outline-1 -outline-offset-1 outline-line">
            <button type="button" aria-label={c.hero.down} title={c.hero.down} onClick={() => onShift(-1)} className={iconButton}>
              <Minus size={14} weight="bold" aria-hidden />
            </button>
            <button type="button" aria-label={c.hero.up} title={c.hero.up} onClick={() => onShift(1)} className={iconButton}>
              <Plus size={14} weight="bold" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2">
        <div className="hidden border-r border-line p-6 md:block">
          <p className={paneLabel}>{c.mock.source}</p>
          <div className="font-mono text-sm leading-6 text-fg">
            {song.map((line, i) =>
              line === '' ? (
                <div key={i} className="h-6" />
              ) : isSectionLabel(line) ? (
                <div key={i} className="text-fg-muted">
                  {line}
                </div>
              ) : (
                <div key={i}>
                  <SourceLine line={line} />
                </div>
              ),
            )}
          </div>
        </div>

        <div className="relative min-h-160 p-4 sm:p-6">
          <p className={paneLabel}>{c.mock.sheet}</p>
          <div className="flex flex-col gap-1">
            {song.map((line, i) =>
              line === '' ? (
                <div key={i} className="h-3" />
              ) : isSectionLabel(line) ? (
                <div key={i} className="caption-3 tracking-wide text-fg-muted uppercase">
                  {line}
                </div>
              ) : (
                <SheetLine
                  key={i}
                  line={line}
                  chordClass="chord h-6 text-sm"
                  textClass="body-3 text-fg"
                  renderChord={(chord, index) =>
                    i === POPOVER_LINE && index === POPOVER_CHORD ? (
                      <span className="relative">
                        <span className="rounded-md bg-accent px-1 text-on-accent">{chord}</span>
                        <ChordPopover chord={popoverChord} />
                      </span>
                    ) : (
                      chord
                    )
                  }
                />
              ),
            )}
          </div>
        </div>
      </div>
    </figure>
  );
}

function ChordPopover({ chord }: { chord: string }) {
  const { c } = useCopy();
  const shape = shapeFor(chord);
  return (
    // 16px card, 12px padding: inner shapes get 4px (rounded-sm)
    <span className="absolute top-full left-1/2 z-10 mt-8 flex w-56 -translate-x-1/2 flex-col gap-3 rounded-2xl bg-raised p-3 font-sans text-fg shadow-[0_16px_32px_-8px_oklch(0_0_0/0.2)] outline-1 -outline-offset-1 outline-line">
      <span className="flex items-center justify-between">
        <span className="font-mono text-xl font-semibold">{chord}</span>
        <button
          type="button"
          aria-label={`${c.mock.play} ${chord}`}
          title={c.mock.play}
          onClick={() => strum(shape)}
          className="grid size-8 place-items-center rounded-sm bg-accent text-on-accent transition-[filter,transform] duration-300 ease-brand hover:brightness-95 active:scale-[0.96]"
        >
          <Play size={14} weight="fill" aria-hidden />
        </button>
      </span>
      <span className="grid place-items-center rounded-sm bg-surface py-2">
        <ChordDiagram shape={shape} name={chord} className="h-28 w-auto" />
      </span>
      <span className="flex flex-col gap-2">
        <span className="caption-5 text-fg-muted">{c.mock.swap}</span>
        <span className="flex flex-wrap gap-1">
          {VARIATIONS.map((suffix) => (
            <span
              key={suffix}
              className={`rounded-sm px-2 py-0.5 font-mono text-xs font-semibold ${suffix === '' ? 'bg-accent-soft text-chord' : 'bg-surface text-fg-muted'}`}
            >
              {chord}
              {suffix}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
