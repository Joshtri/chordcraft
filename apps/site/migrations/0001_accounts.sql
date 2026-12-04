-- Accounts for the ChordCraft app. Songs are not stored here: they stay on each device.

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_iterations INTEGER NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  -- 'web' or 'desktop': where the account was created
  signup_platform TEXT NOT NULL,
  -- times are milliseconds since 1970 (UTC)
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);

CREATE INDEX users_created_at ON users (created_at);
CREATE INDEX users_last_seen_at ON users (last_seen_at);

-- One row per logged in browser or desktop app. Only a hash of the token is kept.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX sessions_user_id ON sessions (user_id);

-- Counts failed logins and new sign ups, to slow down password guessing and spam.
CREATE TABLE attempts (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);
