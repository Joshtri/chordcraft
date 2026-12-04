import { ArrowLeft } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { Download } from '../components/Download';
import { Faq } from '../components/Faq';
import { Features } from '../components/Features';
import { FinalCta } from '../components/FinalCta';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { HowItWorks } from '../components/HowItWorks';
import { Nav, type Page } from '../components/Nav';
import { Problem } from '../components/Problem';
import { Tagline } from '../components/Tagline';
import { site } from '../config';
import { homePath, useCopy } from '../i18n';
import { container, textLink } from '../lib/ui';
import { useReveals } from '../lib/useReveals';
import { AdminPage } from './Admin';

function SkipLink() {
  const { c } = useCopy();
  return (
    <a href="#main" className="btn-primary fixed top-4 left-4 z-[60] -translate-y-24 px-3 py-2 button-sm focus:translate-y-0">
      {c.meta.skip}
    </a>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <Features />
      <Tagline />
      <HowItWorks />
      <Download />
      <Faq />
      <FinalCta />
    </>
  );
}

/** Privacy and terms share one layout. */
function Legal({ which }: { which: 'privacy' | 'terms' }) {
  const { c, t, lang } = useCopy();
  const doc = c.legal[which];

  useEffect(() => {
    document.title = `${doc.title} · ChordCraft`;
  }, [doc.title]);

  return (
    <article className={`${container} pt-16 pb-16 sm:pt-24`}>
      <div className="mx-auto max-w-2xl">
        <a href={homePath(lang)} className={`${textLink} inline-flex items-center gap-2 caption-1`}>
          <ArrowLeft size={14} aria-hidden />
          {c.legal.back}
        </a>
        <h1 className="mt-8 heading-3 text-fg sm:heading-2">{doc.title}</h1>
        <p className="mt-4 caption-5 text-fg-muted">{c.legal.updated}</p>
        <p className="mt-8 body-7 text-fg">{doc.intro}</p>
        <div className="mt-12 flex flex-col gap-8">
          {doc.sections.map((section, i) =>
            // the contact section only shows once a contact email is set in .env
            section.p.includes('{{email}}') && !site.contactEmail ? null : (
              <section key={section.h} className="flex flex-col gap-2">
                <h2 className="heading-6 text-fg">{section.h}</h2>
                <p className="body-3 text-fg-muted">{t(`legal.${which}.sections.${i}.p`, { email: site.contactEmail })}</p>
              </section>
            ),
          )}
        </div>
      </div>
    </article>
  );
}

function NotFound() {
  const { c, lang } = useCopy();
  useEffect(() => {
    document.title = `${c.notFound.title} · ChordCraft`;
  }, [c.notFound.title]);

  return (
    <div className={`${container} flex min-h-[70vh] flex-col items-center justify-center gap-6 pt-12 text-center`}>
      <p className="font-mono text-sm font-semibold text-chord">404</p>
      <h1 className="max-w-[680px] heading-3 text-fg sm:heading-2">{c.notFound.title}</h1>
      <p className="max-w-lg body-7 text-fg-muted">{c.notFound.body}</p>
      <a href={homePath(lang)} className="btn-primary mt-2 px-3 py-2 button-md">
        <ArrowLeft size={16} weight="bold" aria-hidden />
        {c.notFound.action}
      </a>
    </div>
  );
}

export function App({ page }: { page: Page }) {
  const { lang } = useCopy();
  // re-run when the language changes, so new text reveals too
  useReveals([page, lang]);

  // the private user count page has its own small header
  if (page === 'admin') {
    return (
      <>
        <SkipLink />
        <AdminPage />
      </>
    );
  }

  return (
    <>
      <SkipLink />
      <Nav page={page} />
      <main id="main" tabIndex={-1} className="outline-none">
        {page === 'home' && <Home />}
        {page === 'privacy' && <Legal which="privacy" />}
        {page === 'terms' && <Legal which="terms" />}
        {page === 'notFound' && <NotFound />}
      </main>
      <Footer page={page} />
    </>
  );
}
