CREATE TABLE IF NOT EXISTS site_content_entries (
  kind TEXT NOT NULL CHECK (kind IN ('article', 'portfolio', 'faq', 'site_text')),
  id TEXT NOT NULL,
  slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  content JSONB NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (kind, id),
  UNIQUE (kind, slug)
);

CREATE INDEX IF NOT EXISTS site_content_public_order_idx
  ON site_content_entries (kind, is_published, is_deleted, sort_order);
