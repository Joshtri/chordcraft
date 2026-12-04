import { DAY, isLocal, newToken, sha256Hex, type Env } from './auth';

/**
 * Emails with one-time links: confirm an email, or choose a new password.
 * Sent with Cloudflare Email Service. On this computer, without settings, the email is printed to the console.
 */

export type EmailPurpose = 'verify' | 'reset';

/** How long each kind of link works. */
const LIFETIME: Record<EmailPurpose, number> = { verify: 3 * DAY, reset: DAY / 24 };

export type EmailMode = 'send' | 'log' | 'off';

export function emailMode(env: Env, request: Request): EmailMode {
  if (env.EMAIL_FROM && env.EMAIL_API_TOKEN && env.CF_ACCOUNT_ID) return 'send';
  return isLocal(request) ? 'log' : 'off';
}

interface Message {
  to: string;
  subject: string;
  text: string;
  html: string;
}

async function send(env: Env, request: Request, message: Message) {
  if (emailMode(env, request) === 'log') {
    console.log(`\n[email to ${message.to}] ${message.subject}\n${message.text}\n`);
    return;
  }
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.EMAIL_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...message, from: { address: env.EMAIL_FROM, name: 'ChordCraft' } }),
  });
  if (!response.ok) console.error(`email to ${message.to} failed: ${response.status} ${await response.text()}`);
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** A plain, readable email: one paragraph, one button, one note. */
function layout(lead: string, button: string, link: string, note: string) {
  const html = `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#f4f4f5;font-family:-apple-system,'Segoe UI',sans-serif;color:#18181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px">
<tr><td style="font-size:18px;font-weight:600;padding-bottom:16px">ChordCraft</td></tr>
<tr><td style="font-size:16px;line-height:24px;padding-bottom:24px">${escape(lead)}</td></tr>
<tr><td style="padding-bottom:24px"><a href="${escape(link)}" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:12px 20px;border-radius:8px">${escape(button)}</a></td></tr>
<tr><td style="font-size:14px;line-height:20px;color:#52525b">${escape(note)}<br><br>If the button doesn’t work, copy this link into your browser:<br><a href="${escape(link)}" style="color:#52525b;word-break:break-all">${escape(link)}</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${lead}\n\n${button}: ${link}\n\n${note}`;
  return { html, text };
}

const COPY: Record<EmailPurpose, { subject: string; lead: string; button: string; note: string }> = {
  verify: {
    subject: 'Confirm your email for ChordCraft',
    lead: 'Confirm that this is your email address, so you can get back into ChordCraft if you forget your password.',
    button: 'Confirm email',
    note: 'This link works for 3 days. If you didn’t create a ChordCraft account, you can ignore this email.',
  },
  reset: {
    subject: 'Reset your ChordCraft password',
    lead: 'Someone asked to reset the password for your ChordCraft account. Choose a new one with the button below.',
    button: 'Choose a new password',
    note: 'This link works for 1 hour. If you didn’t ask for this, ignore this email and your password stays the same.',
  },
};

/**
 * Makes a one-time link for this person and emails it. Older links of the same kind stop working.
 * Links open the web app, which finishes the job.
 */
export async function sendLink(env: Env, request: Request, user: { id: string; email: string }, purpose: EmailPurpose) {
  const { token, hash } = await newToken();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM email_tokens WHERE user_id = ? AND (purpose = ? OR expires_at < ?)').bind(user.id, purpose, now),
    env.DB.prepare('INSERT INTO email_tokens (token_hash, user_id, purpose, created_at, expires_at) VALUES (?, ?, ?, ?, ?)').bind(
      hash,
      user.id,
      purpose,
      now,
      now + LIFETIME[purpose],
    ),
  ]);

  const link = `${new URL(request.url).origin}/app/?${purpose}=${token}`;
  const { subject, lead, button, note } = COPY[purpose];
  await send(env, request, { to: user.email, subject, ...layout(lead, button, link, note) });
}

/** Uses up a one-time link. Returns the id of the person it belongs to, or null when it is wrong or expired. */
export async function redeemLink(env: Env, token: unknown, purpose: EmailPurpose) {
  if (typeof token !== 'string' || !token || token.length > 200) return null;
  const row = await env.DB.prepare(
    'DELETE FROM email_tokens WHERE token_hash = ? AND purpose = ? AND expires_at > ? RETURNING user_id',
  )
    .bind(await sha256Hex(token), purpose, Date.now())
    .first<{ user_id: string }>();
  return row?.user_id ?? null;
}
