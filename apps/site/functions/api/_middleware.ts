import { DESKTOP_ORIGINS, fail, type Env } from '../../server/auth';

// Runs before every /api route:
// - lets the desktop app (another origin) call the API, with its token in a header
// - refuses changes sent from other websites
// - never caches answers, and turns crashes into a readable error
export const onRequest: PagesFunction<Env> = async ({ request, next }) => {
  const origin = request.headers.get('Origin');
  const url = new URL(request.url);
  // local testing: the app's dev server (another port) proxies to `wrangler pages dev`
  const localDev = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  const sameSite = origin === url.origin || localDev;
  const desktop = origin !== null && DESKTOP_ORIGINS.has(origin);

  const cors: Record<string, string> = desktop
    ? {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      }
    : {};

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

  if (request.method !== 'GET' && origin !== null && !sameSite && !desktop) {
    return fail(403, 'forbidden_origin', 'This request came from another website.');
  }

  let response: Response;
  try {
    response = await next();
  } catch (error) {
    console.error(error);
    response = fail(500, 'server_error', 'Something went wrong on our side. Try again in a moment.');
  }

  response = new Response(response.body, response);
  response.headers.set('Cache-Control', 'no-store');
  for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
  return response;
};
