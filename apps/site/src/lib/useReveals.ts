import { useEffect } from 'react';

/**
 * Fades and lifts every [data-reveal] element the first time it scrolls into
 * view. One observer for the whole page; elements are never hidden again.
 */
export function useReveals(deps: unknown[] = []) {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-shown', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, deps);
}
