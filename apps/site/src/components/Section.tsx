import type { ReactNode } from 'react';
import { container, section } from '../lib/ui';

interface HeaderProps {
  id: string;
  label?: string;
  title: string;
  sub?: string;
  center?: boolean;
}

/** Small label, heading and one line of context above a section. */
export function SectionHeader({ id, label, title, sub, center = false }: HeaderProps) {
  return (
    <div data-reveal className={`flex max-w-2xl flex-col gap-4 ${center ? 'mx-auto items-center text-center' : ''}`}>
      {label && <p className="caption-3 text-chord">{label}</p>}
      <h2 id={id} className="heading-4 text-fg sm:heading-3">
        {title}
      </h2>
      {sub && <p className="body-7 text-fg-muted">{sub}</p>}
    </div>
  );
}

export function Section({ id, labelledBy, children }: { id?: string; labelledBy: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={section}>
      <div className={container}>{children}</div>
    </section>
  );
}
