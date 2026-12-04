import { useEffect, useRef } from 'react';
import { useCopy } from '../i18n';
import { container, section } from '../lib/ui';

/**
 * The big benefit statement. Each word goes from muted to full colour as it
 * crosses a line 35% up from the bottom of the screen, in reading order.
 */
export function Tagline() {
  const { c } = useCopy();
  const ref = useRef<HTMLParagraphElement>(null);
  const words = c.tagline.split(' ').filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => Number(a.dataset.i) - Number(b.dataset.i))
          .forEach((word, k) => {
            word.style.transitionDelay = `${k * 70}ms`;
            word.setAttribute('data-on', '');
            observer.unobserve(word);
          });
      },
      { rootMargin: '0px 0px -35% 0px' },
    );
    el.querySelectorAll('.tagline-word').forEach((w) => observer.observe(w));
    return () => observer.disconnect();
  }, [c.tagline]);

  return (
    <section className={section}>
      <div className={container}>
        <p ref={ref} className="mx-auto max-w-[680px] text-center heading-4 text-fg sm:heading-2">
          {words.map((w, i) => (
            <span key={`${c.tagline}-${i}`} data-i={i} className="tagline-word">
              {w}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
