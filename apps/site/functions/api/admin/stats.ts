import { currentUser, DAY, fail, json, type Env } from '../../../server/auth';

interface Totals {
  total: number;
  verified: number | null;
  new1: number | null;
  new7: number | null;
  new30: number | null;
  active1: number | null;
  active7: number | null;
  active30: number | null;
  web: number | null;
  desktop: number | null;
}

/** GET → user counts for the admin page. Only accounts marked as admin can read it. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await currentUser(env, request);
  if (!user) return fail(401, 'signed_out', 'Log in to keep going.');
  if (!user.isAdmin) return fail(403, 'not_admin', 'This account can’t open the admin page.');

  const now = Date.now();
  const since = (days: number) => now - days * DAY;
  // the last 30 days, today included, counted in UTC days
  const firstDay = new Date(now - 29 * DAY);
  firstDay.setUTCHours(0, 0, 0, 0);

  const [totals, daily, recent] = await env.DB.batch([
    env.DB.prepare(
      `SELECT COUNT(*) AS total, SUM(email_verified_at IS NOT NULL) AS verified,
         SUM(created_at >= ?1) AS new1, SUM(created_at >= ?2) AS new7, SUM(created_at >= ?3) AS new30,
         SUM(last_seen_at >= ?1) AS active1, SUM(last_seen_at >= ?2) AS active7, SUM(last_seen_at >= ?3) AS active30,
         SUM(signup_platform = 'web') AS web, SUM(signup_platform = 'desktop') AS desktop
       FROM users`,
    ).bind(since(1), since(7), since(30)),
    env.DB.prepare(
      `SELECT date(created_at / 1000, 'unixepoch') AS day, COUNT(*) AS count
       FROM users WHERE created_at >= ? GROUP BY day ORDER BY day`,
    ).bind(firstDay.getTime()),
    env.DB.prepare(
      'SELECT email, signup_platform AS platform, email_verified_at IS NOT NULL AS verified, created_at AS createdAt, last_seen_at AS lastSeenAt FROM users ORDER BY created_at DESC LIMIT 50',
    ),
  ]);

  const t = (totals.results[0] ?? { total: 0 }) as Totals;
  const counts = new Map((daily.results as { day: string; count: number }[]).map((r) => [r.day, r.count]));
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = new Date(firstDay.getTime() + i * DAY).toISOString().slice(0, 10);
    return { day, count: counts.get(day) ?? 0 };
  });

  return json({
    generatedAt: now,
    total: t.total,
    verified: t.verified ?? 0,
    signups: { day: t.new1 ?? 0, week: t.new7 ?? 0, month: t.new30 ?? 0 },
    active: { day: t.active1 ?? 0, week: t.active7 ?? 0, month: t.active30 ?? 0 },
    platforms: { web: t.web ?? 0, desktop: t.desktop ?? 0 },
    days,
    recent: (recent.results as { verified: number }[]).map((r) => ({ ...r, verified: !!r.verified })),
  });
};
