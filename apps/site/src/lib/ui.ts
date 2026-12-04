import type { CSSProperties } from 'react';

// Shared class recipes. Variants never set the same property twice,
// because there is no class merging here.

export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-8';

/** Section padding, the same everywhere. */
export const section = 'py-20 sm:py-24';

/** A flat card: neutral surface, hairline all the way round. */
export const card = 'rounded-2xl bg-surface outline-1 -outline-offset-1 outline-line';

/** Small text link in the header and footer. */
export const textLink =
  'rounded-md text-fg-muted transition-colors duration-300 ease-brand hover:text-fg aria-[current]:text-fg';

/** A disabled action that still reads as a button. */
export const btnDisabled =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 button-sm text-fg-muted outline-1 -outline-offset-1 outline-dashed outline-line-strong cursor-not-allowed';

/** Small label above a section heading. */
export const eyebrow = 'caption-3 text-chord';

/** Delay for a staggered reveal, as an inline style. */
export const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;
