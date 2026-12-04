import { useCopy } from '../i18n';
import { card, delay } from '../lib/ui';
import { Section, SectionHeader } from './Section';

export function HowItWorks() {
  const { c } = useCopy();
  return (
    <Section id="how" labelledBy="how-title">
      <SectionHeader id="how-title" label={c.nav.how} title={c.how.title} sub={c.how.sub} />

      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {c.how.steps.map((step, i) => (
          <li key={step.title} data-reveal style={delay(i * 100)} className={`${card} flex flex-col gap-3 p-6 sm:p-8`}>
            <span className="font-mono text-sm font-semibold text-chord">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="heading-6 text-fg">{step.title}</h3>
            <p className="body-6 text-fg-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
