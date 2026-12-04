import { countTry, currentUser, fail, json, overLimit, type Env } from '../../../server/auth';
import { emailMode, sendLink } from '../../../server/email';

const HOUR = 3_600_000;

/** POST → emails a new confirmation link to the logged in person. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const user = await currentUser(env, request);
  if (!user) return fail(401, 'signed_out', 'Log in to keep going.');
  if (user.emailVerified) return json({ ok: true, alreadyVerified: true });
  if (emailMode(env, request) === 'off') return fail(503, 'email_unavailable', 'Sending email isn’t set up yet. Try again later.');

  const key = `verify:${user.id}`;
  if (await overLimit(env, key, 3, HOUR)) {
    return fail(429, 'rate_limited', 'We already sent a few links. Check your spam folder, or try again in an hour.');
  }
  await countTry(env, [key], HOUR);
  await sendLink(env, request, user, 'verify');
  return json({ ok: true });
};
