-- Catalog storage foundation. Content remains JSONB to preserve the existing
-- page models while relational columns support filtering, ordering and pricing.
CREATE TABLE IF NOT EXISTS service_catalog (
  slug TEXT PRIMARY KEY,
  category_slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  content JSONB NOT NULL,
  price_type TEXT NOT NULL DEFAULT 'quote'
    CHECK (price_type IN ('fixed', 'from', 'quote')),
  price_amount BIGINT CHECK (price_amount >= 0),
  timeline TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS service_catalog_category_order_idx
  ON service_catalog (category_slug, sort_order)
  WHERE is_active = TRUE;

CREATE TABLE IF NOT EXISTS package_catalog (
  slug TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  content JSONB NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS package_catalog_order_idx
  ON package_catalog (sort_order)
  WHERE is_active = TRUE;

-- A package has many items. Each item belongs to one package and may point to
-- a service; unmatched items are retained as custom catalog entries.
-- A service can therefore appear in any number of packages, or in none.
CREATE TABLE IF NOT EXISTS package_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  package_slug TEXT NOT NULL REFERENCES package_catalog(slug) ON DELETE CASCADE,
  service_slug TEXT REFERENCES service_catalog(slug),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (package_slug, sort_order)
);

CREATE INDEX IF NOT EXISTS package_items_service_idx
  ON package_items (service_slug);

CREATE TABLE IF NOT EXISTS service_relations (
  service_slug TEXT NOT NULL REFERENCES service_catalog(slug) ON DELETE CASCADE,
  related_service_slug TEXT NOT NULL REFERENCES service_catalog(slug) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  PRIMARY KEY (service_slug, related_service_slug),
  CHECK (service_slug <> related_service_slug)
);

CREATE TABLE IF NOT EXISTS package_relations (
  package_slug TEXT NOT NULL REFERENCES package_catalog(slug) ON DELETE CASCADE,
  related_package_slug TEXT NOT NULL REFERENCES package_catalog(slug) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  PRIMARY KEY (package_slug, related_package_slug),
  CHECK (package_slug <> related_package_slug)
);
