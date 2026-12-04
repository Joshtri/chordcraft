import { fail, json, readBody, type Env } from '../../../server/auth';
import { redeemLink } from '../../../server/email';

/** POST { token } → confirms the email from the link. Works without being logged in, in any browser. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readBody(request);
  if (body instanceof Response) return body;

  const userId = await redeemLink(env, body.token, 'verify');
  if (!userId) {
    return fail(400, 'invalid_link', 'This link has expired or was already used. Send a new one from the ChordCraft settings menu.');
  }
  await env.DB.prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?').bind(Date.now(), userId).run();
  return json({ ok: true });
};
