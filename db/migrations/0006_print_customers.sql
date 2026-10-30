CREATE TABLE IF NOT EXISTS print_customers (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  full_name TEXT NOT NULL CHECK (length(btrim(full_name)) BETWEEN 2 AND 160),
  mobile TEXT NOT NULL CHECK (length(btrim(mobile)) BETWEEN 7 AND 32),
  email TEXT,
  customer_type TEXT NOT NULL DEFAULT 'normal'
    CHECK (customer_type IN ('normal', 'student', 'business')),
  company_name TEXT,
  address TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS print_customers_active_name_idx
  ON print_customers (is_active, full_name);

CREATE INDEX IF NOT EXISTS print_customers_mobile_idx
  ON print_customers (mobile);
