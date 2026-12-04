import { clientIp, countTry, fail, hashPassword, overLimit, readCredentials, startSession, type Env } from '../../../server/auth';
import { emailMode, sendLink } from '../../../server/email';
import { checkHuman } from '../../../server/turnstile';

const HOUR = 3_600_000;

/** POST { email, password, platform, turnstile } → creates the account, logs in and emails a confirmation link. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const input = await readCredentials(request, 'signup');
  if (input instanceof Response) return input;
  const { email, password, platform, body } = input;

  const ipKey = `signup:${clientIp(request)}`;
  if (await overLimit(env, ipKey, 10, HOUR)) {
    return fail(429, 'rate_limited', 'Too many new accounts from this network. Try again in an hour.');
  }
  // before looking up the email, so bots can't use this form to find out who has an account
  const bot = await checkHuman(env, request, body.turnstile, 'signup');
  if (bot) return bot;

  const taken = await env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first();
  if (taken) return fail(409, 'email_taken', 'An account with this email already exists. Log in instead.');

  const { hash, salt, iterations } = await hashPassword(password);
  const user = { id: crypto.randomUUID(), email, is_admin: 0, email_verified_at: null, created_at: Date.now() };
  try {
    await env.DB.prepare(
      `INSERT INTO users (id, email, password_hash, password_salt, password_iterations, signup_platform, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(user.id, email, hash, salt, iterations, platform, user.created_at, user.created_at)
      .run();
  } catch (error) {
    // two sign ups with the same email at the same moment
    if (String(error).includes('UNIQUE')) return fail(409, 'email_taken', 'An account with this email already exists. Log in instead.');
    throw error;
  }
  await countTry(env, [ipKey], HOUR);

  if (emailMode(env, request) !== 'off') waitUntil(sendLink(env, request, user, 'verify').catch(console.error));
  return startSession(env, request, user, platform, 201);
};
