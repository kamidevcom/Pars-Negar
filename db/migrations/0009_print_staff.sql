CREATE TABLE IF NOT EXISTS print_staff (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  full_name TEXT NOT NULL CHECK (length(btrim(full_name)) BETWEEN 2 AND 160),
  position TEXT,
  mobile TEXT,
  email TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS print_staff_active_name_idx
  ON print_staff (is_active, full_name);

ALTER TABLE print_orders
  ADD COLUMN IF NOT EXISTS assigned_staff_id TEXT REFERENCES print_staff(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS print_orders_assigned_staff_created_idx
  ON print_orders (assigned_staff_id, created_at DESC);
