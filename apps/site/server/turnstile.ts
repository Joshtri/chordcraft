import { clientIp, fail, isLocal, type Env } from './auth';

export type HumanAction = 'signup' | 'forgot';

/** True when Turnstile is set up, so sign up and password reset need a passed bot check. */
export const turnstileOn = (env: Env) => !!(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET);

interface Siteverify {
  success: boolean;
  action?: string;
  hostname?: string;
  metadata?: { result_with_testing_key?: boolean };
}

/**
 * Checks the Turnstile token sent with a form. Returns an error response, or null when the visitor passed.
 * Fails closed: a missing token, a network error or a token from another page all count as failed.
 */
export async function checkHuman(env: Env, request: Request, token: unknown, action: HumanAction): Promise<Response | null> {
  if (!turnstileOn(env)) return null;

  const failed = fail(403, 'bot_check_failed', 'We couldn’t confirm you’re a person. Try again.');
  const hostnames = new Set(
    (env.TURNSTILE_HOSTNAMES ?? '')
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean),
  );
  if (typeof token !== 'string' || !token || token.length > 2048 || hostnames.size === 0) return failed;

  let result: Siteverify;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET!, response: token, remoteip: clientIp(request) }),
    });
    if (!response.ok) throw new Error(`siteverify ${response.status}`);
    result = await response.json();
  } catch (error) {
    console.error(error);
    return failed;
  }

  if (!result.success) return failed;
  // Cloudflare's test keys (only used on this computer) don't report an action
  if (result.metadata?.result_with_testing_key && isLocal(request)) return null;
  if (result.action !== action || !result.hostname || !hostnames.has(result.hostname)) return failed;
  return null;
}
