-- SCHEMA: every table the backend needs. Safe to run many times (IF NOT EXISTS).
-- It runs automatically when the server starts (see db/migrate.js).

-- One row per person who has logged in with GitHub.
CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL   PRIMARY KEY,               -- our own id (use this in other tables)
  github_id     BIGINT      NOT NULL UNIQUE,           -- GitHub's id: never changes, even if the username does
  username      TEXT        NOT NULL,                  -- GitHub login, updated on every login
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),    -- first login
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT now()     -- most recent login
);

-- One README link per user. The slug is the random part of the badge URL: /b/<slug>.svg
CREATE TABLE IF NOT EXISTS links (
  id         BIGSERIAL   PRIMARY KEY,
  user_id    BIGINT      NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, -- UNIQUE: one link per user
  slug       TEXT        NOT NULL UNIQUE,                                         -- random, ~10 chars, e.g. "k3J9xQ2mPa"
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
