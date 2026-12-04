import { Plus } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { useCopy } from '../i18n';
import { Section, SectionHeader } from './Section';

/**
 * Questions on the right, one open at a time (native <details name>).
 * Also publishes FAQPage structured data for search.
 */
export function Faq() {
  const { c } = useCopy();
  const items = c.faq.items;

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
    });
    document.head.append(script);
    return () => script.remove();
  }, [items]);

  return (
    <Section id="faq" labelledBy="faq-title">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <SectionHeader id="faq-title" label={c.nav.faq} title={c.faq.title} sub={c.faq.sub} />
          </div>
        </div>

        <div data-reveal className="divide-y divide-line lg:col-span-8">
          {items.map((item, i) => (
            <details key={item.q} name="faq" open={i === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-6 title-2 text-fg [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-fg-muted transition-colors duration-300 ease-brand group-hover:text-fg">
                  <Plus size={14} weight="bold" aria-hidden className="faq-icon transition-transform duration-500 ease-brand" />
                </span>
              </summary>
              <p className="max-w-2xl pr-12 pb-6 body-3 text-fg-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
