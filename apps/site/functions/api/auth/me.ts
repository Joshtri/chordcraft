import { currentUser, fail, json, publicUser, touch, type Env } from '../../../server/auth';

/** GET → the logged in person, or 401. The app calls this when it opens. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await currentUser(env, request);
  if (!user) return fail(401, 'signed_out', 'Log in to keep going.');
  const headers = await touch(env, request, user);
  return json({ user: publicUser(user) }, 200, headers);
};
