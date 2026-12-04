import { clearTries, clientIp, countTry, fail, overLimit, readCredentials, startSession, verifyLogin, type Env } from '../../../server/auth';

const WINDOW = 15 * 60_000;
const TOO_MANY = 'Too many tries. Wait 15 minutes and try again.';

/** POST { email, password, platform } → logs in. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const input = await readCredentials(request, 'login');
  if (input instanceof Response) return input;
  const { email, password, platform } = input;

  const emailKey = `login:${email}`;
  const ipKey = `login-ip:${clientIp(request)}`;
  if ((await overLimit(env, emailKey, 10, WINDOW)) || (await overLimit(env, ipKey, 30, WINDOW))) {
    return fail(429, 'rate_limited', TOO_MANY);
  }

  const user = await verifyLogin(env, email, password);
  if (!user) {
    await countTry(env, [emailKey, ipKey], WINDOW);
    return fail(401, 'invalid_credentials', 'Email or password is incorrect.');
  }

  await clearTries(env, emailKey);
  await env.DB.prepare('UPDATE users SET last_seen_at = ? WHERE id = ?').bind(Date.now(), user.id).run();
  return startSession(env, request, user, platform);
};
