import { useEffect, useRef, useState } from 'react';
import { site } from '../config';
import { homePath, saveLang, useCopy, type Lang } from '../i18n';
import { textLink } from '../lib/ui';

export type Page = 'home' | 'privacy' | 'terms' | 'notFound' | 'admin';

const SECTIONS = ['features', 'how', 'download', 'faq'] as const;
type SectionId = (typeof SECTIONS)[number];

/** The section currently in the middle of the screen, for the nav highlight. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/icon.svg" alt="" width={24} height={24} className="size-6" />
      <span className="title-3 text-fg">ChordCraft</span>
    </span>
  );
}

/**
 * EN / ID. The home page has a URL per language, so it navigates;
 * the other pages switch in place.
 */
export function LangSwitch({ page }: { page: Page }) {
  const { c, lang, i18n } = useCopy();
  const other: Lang = lang === 'en' ? 'id' : 'en';
  const choose = () => saveLang(other);
  const label = <span lang={other}>{c.meta.switchShort}</span>;
  const cls = `${textLink} grid h-8 min-w-8 place-items-center px-2 caption-1 hover:bg-surface-2`;

  return page === 'home' ? (
    <a href={homePath(other) + location.hash} hrefLang={other} aria-label={c.meta.switchLabel} onClick={choose} className={cls}>
      {label}
    </a>
  ) : (
    <button
      type="button"
      aria-label={c.meta.switchLabel}
      onClick={() => {
        choose();
        void i18n.changeLanguage(other);
      }}
      className={cls}
    >
      {label}
    </button>
  );
}

/** A compact bar floating off the top edge, sized to its content. */
export function Nav({ page }: { page: Page }) {
  const { c, lang } = useCopy();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const active = useActiveSection(page === 'home');
  const home = homePath(lang);
  const href = (id: SectionId) => (page === 'home' ? `#${id}` : `${home}#${id}`);
  const links: { id: SectionId; label: string }[] = [
    { id: 'features', label: c.nav.features },
    { id: 'how', label: c.nav.how },
    { id: 'download', label: c.nav.download },
    { id: 'faq', label: c.nav.faq },
  ];

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = before;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)');
    const onChange = () => wide.matches && setOpen(false);
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 rounded-2xl bg-raised/80 py-2 pr-2 pl-4 shadow-[0_8px_24px_-12px_oklch(0_0_0/0.18)] outline-1 -outline-offset-1 outline-line backdrop-blur-xl">
          <a href={home} aria-label={c.meta.homeLabel} className="shrink-0 rounded-md">
            <Wordmark />
          </a>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {links.map((link) => (
                <li key={link.id}>
                  <a
                    href={href(link.id)}
                    aria-current={page === 'home' && active === link.id ? 'location' : undefined}
                    className={`${textLink} block px-3 py-2 caption-1 hover:bg-surface-2 aria-[current]:bg-surface-2`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex">
              <LangSwitch page={page} />
            </span>
            {/* inner radius = 16px bar − 8px gap */}
            <a href={site.appUrl} className="btn-primary px-3 py-2 button-sm">
              {c.cta.short}
            </a>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? c.nav.close : c.nav.open}
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-lg text-fg transition-[background-color,transform] duration-300 ease-brand hover:bg-surface-2 active:scale-[0.96] md:hidden"
            >
              <span aria-hidden className="grid size-4 place-items-center">
                {[0, 1].map((i) => (
                  <span
                    key={i}
                    className={`col-start-1 row-start-1 h-0.5 w-4 rounded-full bg-current transition-transform duration-500 ease-brand ${
                      open ? (i ? '-rotate-45' : 'rotate-45') : i ? 'translate-y-1' : '-translate-y-1'
                    }`}
                  />
                ))}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Small screens: a full height panel, links arriving one after another. */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`fixed inset-0 z-40 bg-bg/95 backdrop-blur-2xl transition-opacity duration-300 ease-brand md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <nav aria-label={c.nav.contents} className="flex h-full flex-col px-4 pt-24 pb-12">
          <ul className="flex flex-col">
            {links.map((link, i) => (
              <li
                key={link.id}
                className={`transition-[opacity,transform] duration-500 ease-brand ${open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
                style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : '0ms' }}
              >
                <a
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={href(link.id)}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg py-3 heading-4 text-fg"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center justify-between">
            <LangSwitch page={page} />
          </div>
        </nav>
      </div>
    </>
  );
}
