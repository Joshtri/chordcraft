import { AppleLogo, ArrowRight, Browser, DownloadSimple, ShieldCheck, WindowsLogo, type Icon } from '@phosphor-icons/react';
import { site } from '../config';
import { useCopy } from '../i18n';
import { btnDisabled, card, delay } from '../lib/ui';
import { Section, SectionHeader } from './Section';

const ICONS: Record<string, Icon> = { web: Browser, windows: WindowsLogo, mac: AppleLogo };
const LINKS: Record<string, string> = { web: site.appUrl, windows: site.downloads.windows, mac: site.downloads.mac };

export function Download() {
  const { c } = useCopy();
  const d = c.download;

  return (
    <Section id="download" labelledBy="download-title">
      <SectionHeader id="download-title" label={c.nav.download} title={d.title} sub={d.sub} />

      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {d.platforms.map((p, i) => {
          const PlatformIcon = ICONS[p.id];
          const href = LINKS[p.id];
          const primary = p.id === 'web';
          return (
            <li key={p.id} data-reveal style={delay(i * 80)} className={`${card} flex flex-col gap-6 p-6 sm:p-8`}>
              <span className="grid size-12 place-items-center rounded-xl bg-raised text-fg outline-1 -outline-offset-1 outline-line">
                <PlatformIcon size={24} aria-hidden />
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="heading-6 text-fg">{p.name}</h3>
                <p className="body-6 text-fg-muted">{p.body}</p>
              </div>
              <div className="mt-auto">
                {href ? (
                  <a href={href} className={`${primary ? 'btn-primary' : 'btn-secondary'} group w-full px-3 py-2 button-sm`}>
                    {!primary && <DownloadSimple size={16} weight="bold" aria-hidden />}
                    {p.action}
                    {primary && <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-brand group-hover:translate-x-0.5" />}
                  </a>
                ) : (
                  // no installer yet: visibly disabled instead of a dead link
                  <span aria-disabled="true" className={`${btnDisabled} w-full`}>
                    {d.soon}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div data-reveal className={`${card} mt-4 flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:p-8`}>
        <ShieldCheck size={24} weight="fill" aria-hidden className="shrink-0 text-chord" />
        <div className="flex flex-col gap-2">
          <p className="heading-6 text-fg">{d.privacyTitle}</p>
          <p className="max-w-2xl body-6 text-fg-muted">{d.privacyBody}</p>
        </div>
      </div>
    </Section>
  );
}
