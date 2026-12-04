import { CheckCircle, XCircle } from '@phosphor-icons/react';
import { useCopy } from '../i18n';
import { toSpacedLines } from '../lib/chords';
import { card, delay } from '../lib/ui';
import { Section, SectionHeader } from './Section';
import { SheetLine, SourceLine } from './SheetLine';

/** Spaces versus brackets, side by side. */
export function Problem() {
  const { c } = useCopy();
  const p = c.problem;
  // spaced for a monospace font, then shown in a proportional one: the chord drifts
  const spaced = toSpacedLines(p.afterSource);

  return (
    <Section labelledBy="problem-title">
      <SectionHeader id="problem-title" title={p.title} sub={p.sub} />

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <figure data-reveal className={`${card} flex flex-col gap-6 p-6 sm:p-8`}>
          <figcaption className="flex items-center gap-2 title-4 text-fg-muted">
            <XCircle size={18} weight="fill" aria-hidden className="text-fg-muted" />
            {p.beforeTitle}
          </figcaption>
          <div className="overflow-x-auto">
            {/* the chord line in a proportional font: that is when spaces stop lining up */}
            <div className="whitespace-pre font-sans text-sm font-semibold text-chord">{spaced.chords}</div>
            <div className="whitespace-pre body-7 text-fg">{spaced.lyric}</div>
          </div>
          <p className="mt-auto caption-2 text-fg-muted">{p.beforeNote}</p>
        </figure>

        <figure data-reveal style={delay(100)} className={`${card} flex flex-col gap-6 p-6 sm:p-8`}>
          <figcaption className="flex items-center gap-2 title-4 text-fg">
            <CheckCircle size={18} weight="fill" aria-hidden className="text-chord" />
            {p.afterTitle}
          </figcaption>
          <div className="flex flex-col gap-3">
            <div className="overflow-x-auto font-mono text-sm text-fg-muted">
              <SourceLine line={p.afterSource} />
            </div>
            <SheetLine line={p.afterSource} />
          </div>
          <p className="mt-auto caption-2 text-fg-muted">{p.afterNote}</p>
        </figure>
      </div>
    </Section>
  );
}
