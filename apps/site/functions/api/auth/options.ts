import { json, type Env } from '../../../server/auth';
import { emailMode } from '../../../server/email';
import { turnstileOn } from '../../../server/turnstile';

/**
 * GET → what the login screen should offer.
 * turnstileSiteKey: show the bot check on sign up and forgot password (null when it is off).
 * email: confirmation and reset emails can be sent.
 */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) =>
  json({
    turnstileSiteKey: turnstileOn(env) ? env.TURNSTILE_SITE_KEY : null,
    email: emailMode(env, request) !== 'off',
  });
