import { useCopy } from '../i18n';
import { container, section } from '../lib/ui';
import { PrimaryCta } from './Hero';

/** The last call to action: the same one as the top of the page. */
export function FinalCta() {
  const { c } = useCopy();
  return (
    <section aria-labelledby="final-title" className={section}>
      <div className={container}>
        <div data-reveal className="flex flex-col items-center gap-6 rounded-3xl bg-surface px-6 py-16 text-center outline-1 -outline-offset-1 outline-line sm:px-12 sm:py-20">
          <h2 id="final-title" className="max-w-[680px] heading-4 text-fg sm:heading-2">
            {c.final.title}
          </h2>
          <p className="max-w-lg body-7 text-fg-muted">{c.final.sub}</p>
          <div className="mt-2">
            <PrimaryCta center />
          </div>
        </div>
      </div>
    </section>
  );
}
