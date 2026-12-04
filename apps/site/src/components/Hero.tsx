import { ArrowRight, Check } from '@phosphor-icons/react';
import { useState, type CSSProperties } from 'react';
import { site } from '../config';
import { useCopy } from '../i18n';
import { chordsOf, plainText, shapeFor } from '../lib/chords';
import { strum } from '../lib/pluck';
import { container, delay } from '../lib/ui';
import { ChordDiagram } from './ChordDiagram';
import { EditorMock } from './EditorMock';
import { SheetLine } from './SheetLine';

/** The one main action, with the reasons it is safe to click right under it. */
export function PrimaryCta({ center = false }: { center?: boolean }) {
  const { c } = useCopy();
  return (
    <div className={`flex flex-col gap-4 ${center ? 'items-center' : 'items-start'}`}>
      <a href={site.appUrl} className="btn-primary group px-3 py-2 button-md">
        {c.cta.primary}
        <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-brand group-hover:translate-x-0.5" />
      </a>
      <ul className={`flex flex-wrap gap-x-4 gap-y-2 caption-2 text-fg-muted ${center ? 'justify-center' : ''}`}>
        {c.cta.proof.map((item) => (
          <li key={item} className="flex items-center gap-1">
            <Check size={14} weight="bold" aria-hidden className="text-chord" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A chord in the headline: shows its shape on hover and strums on click. */
function HeroChord({ chord, index }: { chord: string; index: number }) {
  return (
    <span
      onClick={() => strum(shapeFor(chord))}
      className="group relative -mx-1 inline-block cursor-pointer rounded-md px-1 transition-colors duration-300 ease-brand hover:bg-accent-soft"
    >
      <span className="chord-drop inline-block" style={{ '--drop-delay': `${300 + index * 90}ms` } as CSSProperties}>
        {chord}
      </span>
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-28 -translate-x-1/2 translate-y-1 rounded-xl bg-raised p-2 opacity-0 shadow-[0_12px_32px_-12px_oklch(0_0_0/0.3)] outline-1 -outline-offset-1 outline-line transition-[opacity,transform] duration-300 ease-brand group-hover:translate-y-0 group-hover:opacity-100">
        <ChordDiagram shape={shapeFor(chord)} name={chord} className="h-auto w-full" />
      </span>
    </span>
  );
}

export function Hero() {
  const { c } = useCopy();
  const h = c.hero;
  const [steps, setSteps] = useState(0);
  const shift = (by: number) => setSteps((s) => (s + by + 12) % 12);
  // where each line's chords start, so they drop in reading order
  const offsets = h.headline.map((_, i) => h.headline.slice(0, i).flatMap(chordsOf).length);

  return (
    <section aria-labelledby="hero-title" className="pt-16 pb-20 sm:pt-24 sm:pb-24">
      <div className={`${container} flex flex-col items-center text-center`}>
        {/* the headline is set like a chord sheet: screen readers get the plain words */}
        <h1 id="hero-title" className="sr-only">
          {h.headline.map(plainText).join(' ')}
        </h1>
        <div aria-hidden className="rise-in max-w-[680px] select-none">
          {h.headline.map((line, li) => (
            <SheetLine
              key={li}
              line={line}
              className="justify-center text-left"
              chordClass="chord h-6 text-base sm:h-8 sm:text-lg"
              textClass="hero-gradient heading-3 sm:heading-2"
              renderChord={(chord, i) => <HeroChord chord={chord} index={offsets[li] + i} />}
            />
          ))}
        </div>

        <p style={delay(100)} className="rise-in mt-6 max-w-[680px] body-7 text-fg-muted">
          {h.sub}
        </p>
        <div style={delay(180)} className="rise-in mt-8">
          <PrimaryCta center />
        </div>
      </div>

      {/* the product, working: a flat frame with the editor sitting in it */}
      <div style={delay(260)} className={`${container} rise-in mt-16`}>
        <div className="rounded-3xl bg-surface p-4 outline-1 -outline-offset-1 outline-line sm:p-8 lg:p-12">
          <EditorMock steps={steps} onShift={shift} />
        </div>
      </div>
    </section>
  );
}
