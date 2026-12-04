-- Email confirmation and password reset.

-- When the person opened the confirmation link. NULL means not confirmed yet.
ALTER TABLE users ADD COLUMN email_verified_at INTEGER;

-- One-time links sent by email. Only a hash of the token is kept.
CREATE TABLE email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- 'verify' (confirm the email) or 'reset' (choose a new password)
  purpose TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX email_tokens_user ON email_tokens (user_id, purpose);
