// Shared code for the account API in functions/api.
// Kept outside functions/ so Cloudflare does not turn it into a route.

export interface Env {
  DB: D1Database;
  /** Turnstile (bot check). Sign up and password reset require it when both are set. */
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET?: string;
  /** Comma separated hostnames the Turnstile widget may run on, such as chordcraft-60z.pages.dev. */
  TURNSTILE_HOSTNAMES?: string;
  /** Sending email (confirmation and reset links). Off until all three are set. */
  EMAIL_FROM?: string;
  EMAIL_API_TOKEN?: string;
  CF_ACCOUNT_ID?: string;
}

export type Platform = 'web' | 'desktop';

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  password_salt: string;
  password_iterations: number;
  is_admin: number;
  email_verified_at: number | null;
  created_at: number;
  last_seen_at: number;
}

export interface SessionUser {
  id: string;
  email: string;
  isAdmin: boolean;
  emailVerified: boolean;
  createdAt: number;
  lastSeenAt: number;
  tokenHash: string;
  platform: Platform;
  expiresAt: number;
}

export const DAY = 86_400_000;
const SESSION_DAYS = 90;
// The most PBKDF2 rounds Cloudflare Workers allow.
const ITERATIONS = 100_000;
const COOKIE = 'cc_session';

/** Where the desktop app's pages are served from (Windows, macOS, Linux). */
export const DESKTOP_ORIGINS = new Set(['tauri://localhost', 'http://tauri.localhost', 'https://tauri.localhost']);

/* ---------- responses ---------- */

export const json = (data: unknown, status = 200, headers?: HeadersInit) => Response.json(data, { status, headers });

/** An error the app can show as is: `message` is written for people. */
export const fail = (status: number, error: string, message: string, headers?: HeadersInit) =>
  json({ error, message }, status, headers);

/* ---------- encoding ---------- */

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const toBase64Url = (bytes: Uint8Array) => toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function sha256Hex(text: string) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compares in constant time, so the answer can't be guessed from how long it takes. */
function sameBytes(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** A random token for links and sessions, plus the hash that gets stored. */
export async function newToken() {
  const token = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  return { token, hash: await sha256Hex(token) };
}

/** True when the API runs on this computer (wrangler pages dev). */
export const isLocal = (request: Request) => ['localhost', '127.0.0.1'].includes(new URL(request.url).hostname);

/* ---------- passwords ---------- */

async function pbkdf2(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, ITERATIONS);
  return { hash: toBase64(hash), salt: toBase64(salt), iterations: ITERATIONS };
}

async function checkPassword(password: string, user: UserRow) {
  const hash = await pbkdf2(password, fromBase64(user.password_salt), user.password_iterations);
  return sameBytes(hash, fromBase64(user.password_hash));
}

/** Checks an email and password. Takes as long for an unknown email as for a wrong password. */
export async function verifyLogin(env: Env, email: string, password: string) {
  const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<UserRow>();
  if (!user) {
    await pbkdf2(password, new Uint8Array(16), ITERATIONS);
    return null;
  }
  return (await checkPassword(password, user)) ? user : null;
}

/* ---------- input ---------- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Credentials = { email: string; password: string; platform: Platform; body: Record<string, unknown> };

/** Reads a JSON body, or returns an error response. */
export async function readBody(request: Request): Promise<Record<string, unknown> | Response> {
  try {
    const body = await request.json();
    if (body && typeof body === 'object') return body as Record<string, unknown>;
  } catch {
    // falls through
  }
  return fail(400, 'bad_request', 'Something went wrong sending the form. Try again.');
}

/** Checks a new password. Returns an error response, or null when it is fine. */
export function checkNewPassword(password: string) {
  if (password.length < 8) return fail(400, 'weak_password', 'Use at least 8 characters for your password.');
  if (password.length > 256) return fail(400, 'long_password', 'Use 256 characters or fewer for your password.');
  return null;
}

/**
 * Reads and checks { email, password, platform } from a JSON body. Returns an error response when invalid.
 * Password rules only apply to new accounts.
 */
export async function readCredentials(request: Request, kind: 'signup' | 'login'): Promise<Credentials | Response> {
  const body = await readBody(request);
  if (body instanceof Response) return body;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const platform: Platform = body.platform === 'desktop' ? 'desktop' : 'web';

  if (!EMAIL.test(email) || email.length > 254) {
    return fail(400, 'invalid_email', 'Enter an email address like name@example.com.');
  }
  if (kind === 'login') {
    if (!password) return fail(400, 'missing_password', 'Enter your password.');
    if (password.length > 256) return fail(400, 'long_password', 'Use 256 characters or fewer for your password.');
  } else {
    const weak = checkNewPassword(password);
    if (weak) return weak;
  }
  return { email, password, platform, body };
}

export const clientIp = (request: Request) => request.headers.get('CF-Connecting-IP') ?? 'local';

/* ---------- sessions ---------- */

const isHttps = (request: Request) => new URL(request.url).protocol === 'https:';

function cookie(request: Request, value: string, maxAgeSeconds: number) {
  const secure = isHttps(request) ? '; Secure' : '';
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export const clearCookie = (request: Request) => cookie(request, '', 0);

function readToken(request: Request) {
  const auth = request.headers.get('Authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim() || null;
  const cookies = request.headers.get('Cookie') ?? '';
  for (const part of cookies.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE) return rest.join('=') || null;
  }
  return null;
}

/**
 * Starts a session and builds the response.
 * The website gets an HttpOnly cookie; the desktop app gets the token in the body, since it runs on another origin.
 */
export async function startSession(env: Env, request: Request, user: Pick<UserRow, 'id' | 'email' | 'is_admin' | 'email_verified_at' | 'created_at'>, platform: Platform, status = 200) {
  const { token, hash } = await newToken();
  const now = Date.now();
  const expiresAt = now + SESSION_DAYS * DAY;
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, platform, created_at, expires_at) VALUES (?, ?, ?, ?, ?)').bind(
      hash,
      user.id,
      platform,
      now,
      expiresAt,
    ),
    // tidy up this person's old sessions while we are here
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at < ?').bind(user.id, now),
  ]);

  const body = { user: publicUser({ ...user, isAdmin: !!user.is_admin, emailVerified: user.email_verified_at !== null, createdAt: user.created_at }) };
  if (platform === 'desktop') return json({ ...body, token }, status);
  return json(body, status, { 'Set-Cookie': cookie(request, token, SESSION_DAYS * 86_400) });
}

/** The logged in person for this request, or null. */
export async function currentUser(env: Env, request: Request): Promise<SessionUser | null> {
  const token = readToken(request);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.is_admin, u.email_verified_at, u.created_at, u.last_seen_at, s.platform, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(tokenHash, Date.now())
    .first<{ id: string; email: string; is_admin: number; email_verified_at: number | null; created_at: number; last_seen_at: number; platform: Platform; expires_at: number }>();
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    isAdmin: !!row.is_admin,
    emailVerified: row.email_verified_at !== null,
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at,
    tokenHash,
    platform: row.platform,
    expiresAt: row.expires_at,
  };
}

/**
 * Notes that the person used the app (at most once an hour) and keeps an active session from expiring.
 * Returns a refreshed cookie for the website when the session was extended.
 */
export async function touch(env: Env, request: Request, user: SessionUser): Promise<HeadersInit | undefined> {
  const now = Date.now();
  const writes: D1PreparedStatement[] = [];
  if (now - user.lastSeenAt > DAY / 24) {
    writes.push(env.DB.prepare('UPDATE users SET last_seen_at = ? WHERE id = ?').bind(now, user.id));
  }
  // extend once a week, so someone who opens the app regularly never gets logged out
  const extend = user.expiresAt - now < (SESSION_DAYS - 7) * DAY;
  if (extend) {
    writes.push(env.DB.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').bind(now + SESSION_DAYS * DAY, user.tokenHash));
  }
  if (writes.length) await env.DB.batch(writes);
  if (!extend || user.platform === 'desktop') return undefined;
  const token = readToken(request);
  return token ? { 'Set-Cookie': cookie(request, token, SESSION_DAYS * 86_400) } : undefined;
}

export const publicUser = (u: { id: string; email: string; isAdmin: boolean; emailVerified: boolean; createdAt: number }) => ({
  id: u.id,
  email: u.email,
  isAdmin: u.isAdmin,
  emailVerified: u.emailVerified,
  createdAt: u.createdAt,
});

/* ---------- rate limits ---------- */

/** True when `key` already used up `limit` tries in the current window. */
export async function overLimit(env: Env, key: string, limit: number, windowMs: number) {
  const row = await env.DB.prepare('SELECT count, window_start FROM attempts WHERE key = ?')
    .bind(key)
    .first<{ count: number; window_start: number }>();
  return !!row && Date.now() - row.window_start < windowMs && row.count >= limit;
}

/** Counts one try for each key. A key whose window ran out starts again at one. */
export async function countTry(env: Env, keys: string[], windowMs: number) {
  const now = Date.now();
  const stale = now - windowMs;
  await env.DB.batch([
    ...keys.map((key) =>
      env.DB.prepare(
        `INSERT INTO attempts (key, count, window_start) VALUES (?1, 1, ?2)
         ON CONFLICT (key) DO UPDATE SET
           count = CASE WHEN window_start < ?3 THEN 1 ELSE count + 1 END,
           window_start = CASE WHEN window_start < ?3 THEN ?2 ELSE window_start END`,
      ).bind(key, now, stale),
    ),
    env.DB.prepare('DELETE FROM attempts WHERE window_start < ?').bind(now - DAY),
  ]);
}

export const clearTries = (env: Env, key: string) => env.DB.prepare('DELETE FROM attempts WHERE key = ?').bind(key).run();
