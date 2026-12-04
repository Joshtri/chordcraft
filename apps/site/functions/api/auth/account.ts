import { clearCookie, currentUser, fail, json, verifyLogin, type Env } from '../../../server/auth';

/** DELETE { password } → removes the account and every session. Songs on the device are not touched. */
export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  const user = await currentUser(env, request);
  if (!user) return fail(401, 'signed_out', 'Log in to keep going.');

  let password = '';
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password === 'string') password = body.password;
  } catch {
    // handled below as a wrong password
  }
  if (!(await verifyLogin(env, user.email, password))) {
    return fail(401, 'invalid_credentials', 'That password is incorrect.');
  }

  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM email_tokens WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ]);
  return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(request) });
};
