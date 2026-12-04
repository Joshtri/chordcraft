import { checkNewPassword, clearTries, fail, hashPassword, readBody, startSession, type Env, type Platform } from '../../../server/auth';
import { redeemLink } from '../../../server/email';

/**
 * POST { token, password, platform } → sets a new password from the emailed link and logs in.
 * Logs out every other device, since someone else may have known the old password.
 */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readBody(request);
  if (body instanceof Response) return body;
  const password = typeof body.password === 'string' ? body.password : '';
  const platform: Platform = body.platform === 'desktop' ? 'desktop' : 'web';
  const weak = checkNewPassword(password);
  if (weak) return weak;

  const userId = await redeemLink(env, body.token, 'reset');
  if (!userId) {
    return fail(400, 'invalid_link', 'This link has expired or was already used. Ask for a new one from the login screen.');
  }

  const { hash, salt, iterations } = await hashPassword(password);
  const now = Date.now();
  // the link reached their inbox, so the email is confirmed too
  const [, , user] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET password_hash = ?, password_salt = ?, password_iterations = ?,
         email_verified_at = COALESCE(email_verified_at, ?), last_seen_at = ?
       WHERE id = ?`,
    ).bind(hash, salt, iterations, now, now, userId),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId),
    env.DB.prepare('SELECT id, email, is_admin, email_verified_at, created_at FROM users WHERE id = ?').bind(userId),
  ]);
  const row = user.results[0] as
    | { id: string; email: string; is_admin: number; email_verified_at: number | null; created_at: number }
    | undefined;
  if (!row) return fail(400, 'invalid_link', 'This account no longer exists.');

  await clearTries(env, `login:${row.email}`);
  return startSession(env, request, row, platform);
};
