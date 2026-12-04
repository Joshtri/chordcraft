import { clientIp, countTry, fail, json, overLimit, readBody, type Env } from '../../../server/auth';
import { emailMode, sendLink } from '../../../server/email';
import { checkHuman } from '../../../server/turnstile';

const HOUR = 3_600_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST { email, turnstile } → emails a link to choose a new password.
 * Answers the same whether or not the email has an account, so it can't be used to find out who signed up.
 */
export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const body = await readBody(request);
  if (body instanceof Response) return body;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL.test(email) || email.length > 254) {
    return fail(400, 'invalid_email', 'Enter an email address like name@example.com.');
  }
  if (emailMode(env, request) === 'off') {
    return fail(503, 'email_unavailable', 'Password reset isn’t available yet. Try again later.');
  }

  const ipKey = `forgot-ip:${clientIp(request)}`;
  const emailKey = `forgot:${email}`;
  if ((await overLimit(env, ipKey, 10, HOUR)) || (await overLimit(env, emailKey, 3, HOUR))) {
    return fail(429, 'rate_limited', 'Too many reset emails. Check your inbox and spam folder, or try again in an hour.');
  }
  const bot = await checkHuman(env, request, body.turnstile, 'forgot');
  if (bot) return bot;
  await countTry(env, [ipKey, emailKey], HOUR);

  const user = await env.DB.prepare('SELECT id, email FROM users WHERE email = ?').bind(email).first<{ id: string; email: string }>();
  // sent in the background, so the answer takes as long for an unknown email
  if (user) waitUntil(sendLink(env, request, user, 'reset').catch(console.error));
  return json({ ok: true });
};
