-- Publish a price for every active service. Amounts are in Iranian toman.
UPDATE service_catalog AS service
SET price_type = pricing.price_type,
    price_amount = pricing.price_amount,
    updated_at = NOW()
FROM (VALUES
  ('logo-design', 'fixed', 500000),
  ('visual-identity', 'fixed', 2000000),
  ('business-card-design', 'fixed', 500000),
  ('letterhead-invoice-design', 'fixed', 2000000),
  ('brochure-catalog-design', 'fixed', 1000000),
  ('flyer-poster-design', 'fixed', 500000),
  ('banner-design', 'fixed', 500000),
  ('brand-redesign', 'fixed', 3000000),
  ('business-card-print', 'from', 4000000),
  ('flyer-brochure-print', 'from', 1000000),
  ('poster-banner-print', 'from', 600000),
  ('label-print', 'from', 200000),
  ('packaging-promotional-print', 'from', 2000000),
  ('custom-print', 'from', 1000000),
  ('corporate-website', 'from', 5000000),
  ('service-business-website', 'from', 6000000),
  ('landing-page', 'fixed', 500000),
  ('ecommerce-website', 'fixed', 15000000),
  ('custom-admin-panel', 'from', 10000000),
  ('custom-web-app', 'from', 5000000),
  ('website-maintenance', 'from', 5000000),
  ('process-analysis', 'from', 5000000),
  ('order-management', 'from', 4000000),
  ('customer-management', 'from', 7000000),
  ('inventory-payment-workflows', 'from', 8000000),
  ('management-dashboards', 'from', 10000000),
  ('reporting-analytics', 'from', 10000000),
  ('workflow-automation', 'from', 30000000),
  ('system-integration', 'from', 10000000),
  ('custom-business-software', 'from', 20000000)
) AS pricing(slug, price_type, price_amount)
WHERE service.slug = pricing.slug;
