import { site } from '../config';
import { homePath, useCopy } from '../i18n';
import { container, textLink } from '../lib/ui';
import { LangSwitch, Wordmark, type Page } from './Nav';

export function Footer({ page }: { page: Page }) {
  const { c, lang } = useCopy();
  const home = homePath(lang);
  const anchor = (id: string) => (page === 'home' ? `#${id}` : `${home}#${id}`);
  const current = (p: Page) => (page === p ? ('page' as const) : undefined);
  const link = `${textLink} caption-2 self-start`;

  return (
    <footer className="mt-12 border-t border-line py-16">
      <div className={`${container} grid gap-12 sm:grid-cols-2 lg:grid-cols-12`}>
        <div className="flex flex-col items-start gap-4 lg:col-span-6">
          <a href={home} aria-label={c.meta.homeLabel} className="rounded-md">
            <Wordmark />
          </a>
          <p className="max-w-xs caption-2 text-fg-muted">{c.meta.tagline}.</p>
          <LangSwitch page={page} />
        </div>

        <nav aria-label={c.footer.product} className="flex flex-col gap-3 lg:col-span-3">
          <h2 className="caption-3 text-fg">{c.footer.product}</h2>
          <a href={anchor('features')} className={link}>
            {c.nav.features}
          </a>
          <a href={anchor('download')} className={link}>
            {c.nav.download}
          </a>
          <a href={anchor('faq')} className={link}>
            {c.nav.faq}
          </a>
          <a href={site.appUrl} className={link}>
            {c.cta.short}
          </a>
        </nav>

        <nav aria-label={c.footer.legal} className="flex flex-col gap-3 lg:col-span-3">
          <h2 className="caption-3 text-fg">{c.footer.legal}</h2>
          <a href="/privacy.html" aria-current={current('privacy')} className={link}>
            {c.footer.privacy}
          </a>
          <a href="/terms.html" aria-current={current('terms')} className={link}>
            {c.footer.terms}
          </a>
        </nav>
      </div>

      <div className={`${container} mt-12 flex flex-col gap-2 caption-5 text-fg-muted sm:flex-row sm:justify-between`}>
        <p>
          © {new Date().getFullYear()} {c.footer.rights}. {c.footer.colophon}
        </p>
        <p>
          <a href="https://github.com/tombatossals/chords-db" className={textLink}>
            {c.footer.credits}
          </a>
        </p>
      </div>
    </footer>
  );
}
