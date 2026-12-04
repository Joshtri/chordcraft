import { clearCookie, currentUser, json, type Env } from '../../../server/auth';

/** POST → ends this session. Always succeeds, so the app can log out even with a stale token. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const user = await currentUser(env, request);
  if (user) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(user.tokenHash).run();
  return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(request) });
};
