CREATE TABLE IF NOT EXISTS form_submissions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('inquiry', 'consultation')),
  reference_id TEXT NOT NULL UNIQUE,
  requester_name TEXT NOT NULL,
  contact_value TEXT NOT NULL,
  preferred_contact TEXT NOT NULL CHECK (preferred_contact IN ('phone', 'message', 'email')),
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS form_submissions_created_at_idx
  ON form_submissions (created_at DESC);

CREATE INDEX IF NOT EXISTS form_submissions_kind_created_at_idx
  ON form_submissions (kind, created_at DESC);

CREATE TABLE IF NOT EXISTS submission_rate_limits (
  ip_hash CHAR(64) NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL CHECK (request_count > 0),
  PRIMARY KEY (ip_hash, window_start)
);

CREATE INDEX IF NOT EXISTS submission_rate_limits_window_idx
  ON submission_rate_limits (window_start);
