CREATE TABLE IF NOT EXISTS print_orders (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  order_number BIGINT GENERATED ALWAYS AS IDENTITY (START WITH 1000) UNIQUE,
  customer_id TEXT NOT NULL REFERENCES print_customers(id) ON DELETE RESTRICT,
  service_slug TEXT NOT NULL,
  service_title TEXT NOT NULL,
  price_type TEXT NOT NULL CHECK (price_type IN ('fixed', 'from', 'quote')),
  unit_price BIGINT NOT NULL CHECK (unit_price >= 0),
  discount BIGINT NOT NULL DEFAULT 0 CHECK (discount >= 0),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewing', 'in_progress', 'ready', 'delivered', 'on_hold', 'needs_revision', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent', 'very_urgent')),
  description TEXT,
  internal_note TEXT,
  expected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS print_orders_status_created_idx
  ON print_orders (status, created_at DESC);

CREATE INDEX IF NOT EXISTS print_orders_customer_created_idx
  ON print_orders (customer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS print_order_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (to_status IN ('new', 'reviewing', 'in_progress', 'ready', 'delivered', 'on_hold', 'needs_revision', 'cancelled')),
  CHECK (from_status IS NULL OR from_status IN ('new', 'reviewing', 'in_progress', 'ready', 'delivered', 'on_hold', 'needs_revision', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS print_order_status_history_order_created_idx
  ON print_order_status_history (order_id, created_at DESC);
