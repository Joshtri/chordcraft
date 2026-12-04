import { ArrowClockwise, ArrowSquareOut } from '@phosphor-icons/react';
import { useCallback, useEffect, useState } from 'react';
import { Wordmark } from '../components/Nav';
import { site } from '../config';
import { card, container, textLink } from '../lib/ui';

// The private user count page at /admin. Only accounts marked as admin can load the numbers
// (see `bun run make-admin`). Internal tool, so English only.

interface Stats {
  generatedAt: number;
  total: number;
  verified: number;
  signups: { day: number; week: number; month: number };
  active: { day: number; week: number; month: number };
  platforms: { web: number; desktop: number };
  days: { day: string; count: number }[];
  recent: { email: string; platform: 'web' | 'desktop'; verified: boolean; createdAt: number; lastSeenAt: number }[];
}

type Load =
  | { kind: 'loading' }
  | { kind: 'ready'; stats: Stats }
  | { kind: 'signedOut' }
  | { kind: 'notAdmin' }
  | { kind: 'error'; message: string };

const number = new Intl.NumberFormat('en');
const shortDate = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' });
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function ago(ms: number) {
  const minutes = Math.round((ms - Date.now()) / 60_000);
  if (minutes > -60) return relative.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, 'hour');
  return relative.format(Math.round(hours / 24), 'day');
}

const plural = (n: number, word: string) => `${number.format(n)} ${word}${n === 1 ? '' : 's'}`;

export function AdminPage() {
  const [load, setLoad] = useState<Load>({ kind: 'loading' });
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/stats', { credentials: 'same-origin' });
      if (res.status === 401) setLoad({ kind: 'signedOut' });
      else if (res.status === 403) setLoad({ kind: 'notAdmin' });
      else if (!res.ok) setLoad({ kind: 'error', message: 'The numbers could not be loaded. Try again in a moment.' });
      else setLoad({ kind: 'ready', stats: (await res.json()) as Stats });
    } catch {
      setLoad({ kind: 'error', message: 'Can’t reach the server. Check your connection and try again.' });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Users · ChordCraft';
    void fetchStats();
  }, [fetchStats]);

  return (
    <>
      <header className={`${container} flex h-16 items-center justify-between gap-4`}>
        <a href="/" aria-label="ChordCraft home" className="rounded-md">
          <Wordmark />
        </a>
        <a href={site.appUrl} className={`${textLink} inline-flex items-center gap-2 caption-1`}>
          Open the app
          <ArrowSquareOut size={14} aria-hidden />
        </a>
      </header>

      <main id="main" tabIndex={-1} className={`${container} pt-8 pb-24 outline-none sm:pt-12`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="heading-4 text-fg sm:heading-3">Users</h1>
            <p className="mt-2 caption-2 text-fg-muted" aria-live="polite">
              {load.kind === 'ready' ? `Updated ${ago(load.stats.generatedAt)}` : 'Accounts created in the ChordCraft app'}
            </p>
          </div>
          {load.kind === 'ready' && (
            <button
              type="button"
              onClick={() => void fetchStats()}
              disabled={refreshing}
              className="btn-secondary px-3 py-2 button-sm disabled:opacity-60"
            >
              <ArrowClockwise size={16} aria-hidden className={refreshing ? 'motion-safe:animate-spin' : ''} />
              {refreshing ? 'Refreshing' : 'Refresh'}
            </button>
          )}
        </div>

        <div className="mt-8">
          {load.kind === 'loading' && <Skeleton />}
          {load.kind === 'ready' && <Dashboard stats={load.stats} />}
          {load.kind === 'signedOut' && (
            <Notice
              title="Log in to see your users"
              body="This page uses your ChordCraft account. Log in to the app with your admin account, then come back here."
              action={{ href: site.appUrl, label: 'Log in to the app' }}
            />
          )}
          {load.kind === 'notAdmin' && (
            <Notice
              title="This account can’t open this page"
              body="Only admin accounts can see user numbers. Make your account an admin by running “bun run make-admin your@email” in the ChordCraft folder."
            />
          )}
          {load.kind === 'error' && (
            <Notice title="Something went wrong" body={load.message} onRetry={() => void fetchStats()} />
          )}
        </div>
      </main>
    </>
  );
}

function Notice(props: { title: string; body: string; action?: { href: string; label: string }; onRetry?: () => void }) {
  return (
    <div className={`${card} flex max-w-xl flex-col items-start gap-3 p-6 sm:p-8`}>
      <h2 className="heading-6 text-fg">{props.title}</h2>
      <p className="body-3 text-pretty text-fg-muted">{props.body}</p>
      {props.action && (
        <a href={props.action.href} className="btn-primary mt-2 px-3 py-2 button-md">
          {props.action.label}
        </a>
      )}
      {props.onRetry && (
        <button type="button" onClick={props.onRetry} className="btn-secondary mt-2 px-3 py-2 button-md">
          Try again
        </button>
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-4 motion-safe:animate-pulse" aria-busy="true" aria-label="Loading user numbers">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${card} h-36`} />
        ))}
      </div>
      <div className={`${card} h-72`} />
    </div>
  );
}

/** One number with its label, plus up to three smaller ones underneath. */
function Tile({ label, value, parts }: { label: string; value: number | string; parts?: [string, number][] }) {
  return (
    <div className={`${card} flex flex-col gap-3 p-6`}>
      <p className="caption-1 text-fg-muted">{label}</p>
      <p className="heading-3 text-fg tabular-nums">{typeof value === 'number' ? number.format(value) : value}</p>
      {parts && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 caption-2">
          {parts.map(([name, n]) => (
            <div key={name} className="flex gap-1">
              <dt className="text-fg-muted">{name}</dt>
              <dd className="text-fg tabular-nums">{number.format(n)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Dashboard({ stats }: { stats: Stats }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile
          label="Total accounts"
          value={stats.total}
          parts={[
            ['Email confirmed', stats.verified],
            ['Not yet', stats.total - stats.verified],
          ]}
        />
        <Tile
          label="New in the last 30 days"
          value={stats.signups.month}
          parts={[
            ['24 hours', stats.signups.day],
            ['7 days', stats.signups.week],
          ]}
        />
        <Tile
          label="Active in the last 30 days"
          value={stats.active.month}
          parts={[
            ['24 hours', stats.active.day],
            ['7 days', stats.active.week],
          ]}
        />
        <Tile
          label="Web / desktop sign ups"
          value={`${number.format(stats.platforms.web)} / ${number.format(stats.platforms.desktop)}`}
        />
      </div>
      <SignupChart days={stats.days} />
      <RecentTable rows={stats.recent} total={stats.total} />
    </div>
  );
}

/** A tidy top for the y axis: 1, 2, 5, 10, 20, 50... */
function niceMax(max: number) {
  if (max <= 4) return Math.max(max, 1);
  const step = 10 ** Math.floor(Math.log10(max));
  for (const m of [1, 2, 5, 10]) if (m * step >= max) return m * step;
  return 10 * step;
}

function SignupChart({ days }: { days: Stats['days'] }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const top = niceMax(Math.max(...days.map((d) => d.count)));
  const label = (d: Stats['days'][number]) => `${shortDate.format(new Date(d.day))}: ${plural(d.count, 'sign up')}`;
  const shown = hover === null ? null : days[hover];

  return (
    <section aria-labelledby="chart-title" className={`${card} p-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="chart-title" className="title-3 text-fg">
          Sign ups per day
        </h2>
        <p className="caption-2 text-fg-muted">
          {plural(total, 'sign up')} in the last 30 days
        </p>
      </div>

      <div className="mt-6 flex gap-3">
        {/* y axis: just the top and zero, recessive */}
        <div className="flex h-48 flex-col justify-between text-right caption-5 text-fg-muted tabular-nums" aria-hidden>
          <span className="-translate-y-2">{number.format(top)}</span>
          <span className="translate-y-2">0</span>
        </div>

        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line" aria-hidden />
          <div
            role="list"
            aria-label="Sign ups per day for the last 30 days"
            className="relative flex h-48 items-end gap-0.5 border-b border-line-strong"
            onMouseLeave={() => setHover(null)}
          >
            {days.map((d, i) => (
              <div
                key={d.day}
                role="listitem"
                tabIndex={0}
                aria-label={label(d)}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="group flex h-full flex-1 items-end rounded-sm outline-offset-2"
              >
                <div
                  className="w-full rounded-t-[4px] bg-fg transition-opacity duration-300 ease-brand group-hover:opacity-70"
                  style={{ height: d.count ? `max(${(d.count / top) * 100}%, 2px)` : 0 }}
                />
              </div>
            ))}
          </div>

          {shown && hover !== null && (
            <div
              role="status"
              className="pointer-events-none absolute top-3 z-10 w-max -translate-x-1/2 rounded-lg bg-raised px-3 py-2 whitespace-nowrap shadow-lg outline-1 -outline-offset-1 outline-line"
              style={{ left: `clamp(64px, ${((hover + 0.5) / days.length) * 100}%, calc(100% - 64px))` }}
            >
              <p className="caption-4 text-fg-muted">{shortDate.format(new Date(shown.day))}</p>
              <p className="body-5 text-fg tabular-nums">{plural(shown.count, 'sign up')}</p>
            </div>
          )}

          <div className="mt-2 flex justify-between caption-5 text-fg-muted" aria-hidden>
            <span>{shortDate.format(new Date(days[0].day))}</span>
            <span>{shortDate.format(new Date(days[days.length - 1].day))}</span>
          </div>
        </div>
      </div>

      <details className="mt-4">
        <summary className="w-fit cursor-pointer rounded-md caption-1 text-fg-muted hover:text-fg">View as table</summary>
        <table className="mt-3 w-full max-w-sm caption-2">
          <thead>
            <tr className="text-left text-fg-muted">
              <th className="py-1 font-medium">Day (UTC)</th>
              <th className="py-1 text-right font-medium">Sign ups</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.day} className="border-t border-line">
                <td className="py-1 text-fg">{shortDate.format(new Date(d.day))}</td>
                <td className="py-1 text-right text-fg tabular-nums">{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function RecentTable({ rows, total }: { rows: Stats['recent']; total: number }) {
  return (
    <section aria-labelledby="recent-title" className={`${card} p-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="recent-title" className="title-3 text-fg">
          Newest accounts
        </h2>
        {total > rows.length && <p className="caption-2 text-fg-muted">The latest {rows.length} of {number.format(total)}</p>}
      </div>

      {rows.length === 0 ? (
        <div className="mt-4 flex flex-col items-start gap-2">
          <p className="body-5 text-fg">No accounts yet</p>
          <p className="caption-2 text-fg-muted">New sign ups from the app show up here, newest first.</p>
          <a href={site.appUrl} className={`${textLink} caption-1 underline underline-offset-4`}>
            Create the first one in the app
          </a>
        </div>
      ) : (
        <div className="-mx-6 mt-4 overflow-x-auto px-6">
          <table className="w-full min-w-[560px] caption-2">
            <thead>
              <tr className="text-left text-fg-muted">
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Signed up</th>
                <th className="py-2 pr-4 font-medium">Last active</th>
                <th className="py-2 pr-4 font-medium">From</th>
                <th className="py-2 font-medium">Email confirmed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email} className="border-t border-line">
                  <td className="max-w-64 truncate py-2 pr-4 text-fg" title={r.email}>
                    {r.email}
                  </td>
                  <td className="py-2 pr-4 whitespace-nowrap text-fg">{fullDate.format(r.createdAt)}</td>
                  <td className="py-2 pr-4 whitespace-nowrap text-fg-muted">{ago(r.lastSeenAt)}</td>
                  <td className="py-2 pr-4 text-fg-muted">{r.platform === 'desktop' ? 'Desktop' : 'Web'}</td>
                  <td className="py-2 text-fg-muted">{r.verified ? 'Yes' : 'Not yet'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
