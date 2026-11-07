-- Website checkout + gateway-ready payment model.
-- Keeps orders.status as fulfillment workflow; payment lives in payment_status.

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'admin';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_payment_status_check'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT orders_payment_status_check
      CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'failed', 'refunded'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_source_check'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT orders_source_check
      CHECK (source IN ('admin', 'website'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS orders_payment_status_idx
  ON orders (payment_status);

CREATE TABLE IF NOT EXISTS payment_intents (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  amount BIGINT NOT NULL CHECK (amount > 0),
  provider TEXT NOT NULL CHECK (provider IN ('mock', 'zarinpal')),
  status TEXT NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'redirected', 'paid', 'failed', 'cancelled', 'expired')),
  authority TEXT NOT NULL UNIQUE,
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes'),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS payment_intents_order_created_idx
  ON payment_intents (order_id, created_at DESC);

CREATE INDEX IF NOT EXISTS payment_intents_status_idx
  ON payment_intents (status);

CREATE TABLE IF NOT EXISTS payment_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payment_intent_id TEXT REFERENCES payment_intents(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  provider TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS payment_events_intent_created_idx
  ON payment_events (payment_intent_id, created_at DESC);

ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_method_check;
ALTER TABLE payments
  ADD CONSTRAINT payments_method_check
  CHECK (method IN ('cash', 'card', 'transfer', 'other', 'online'));

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS provider TEXT,
  ADD COLUMN IF NOT EXISTS payment_intent_id TEXT,
  ADD COLUMN IF NOT EXISTS authority TEXT,
  ADD COLUMN IF NOT EXISTS ref_id TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'succeeded';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_provider_check'
  ) THEN
    ALTER TABLE payments
      ADD CONSTRAINT payments_provider_check
      CHECK (provider IS NULL OR provider IN ('mock', 'zarinpal'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_status_check'
  ) THEN
    ALTER TABLE payments
      ADD CONSTRAINT payments_status_check
      CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_payment_intent_id_fkey'
  ) THEN
    ALTER TABLE payments
      ADD CONSTRAINT payments_payment_intent_id_fkey
      FOREIGN KEY (payment_intent_id) REFERENCES payment_intents(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_payment_intent_id_key'
  ) THEN
    ALTER TABLE payments
      ADD CONSTRAINT payments_payment_intent_id_key UNIQUE (payment_intent_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_authority_key'
  ) THEN
    ALTER TABLE payments
      ADD CONSTRAINT payments_authority_key UNIQUE (authority);
  END IF;
END $$;
