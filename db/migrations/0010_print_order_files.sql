CREATE TABLE IF NOT EXISTS print_order_files (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  order_id TEXT NOT NULL REFERENCES print_orders(id) ON DELETE RESTRICT,
  original_name TEXT NOT NULL CHECK (length(btrim(original_name)) BETWEEN 1 AND 180),
  blob_pathname TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 52428800),
  version INTEGER NOT NULL CHECK (version > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by TEXT NOT NULL DEFAULT 'admin'
);

CREATE INDEX IF NOT EXISTS print_order_files_order_created_idx
  ON print_order_files (order_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS print_order_files_name_version_idx
  ON print_order_files (order_id, lower(original_name), version);
