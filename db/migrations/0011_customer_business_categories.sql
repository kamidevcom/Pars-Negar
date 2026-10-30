ALTER TABLE print_customers
  DROP CONSTRAINT IF EXISTS print_customers_customer_type_check;

ALTER TABLE print_customers
  ADD CONSTRAINT print_customers_customer_type_check
  CHECK (customer_type IN (
    'individual', 'retail', 'manufacturing', 'services', 'food_hospitality',
    'education', 'healthcare', 'technology', 'construction', 'finance_legal',
    'culture_media', 'public_nonprofit', 'other',
    'normal', 'student', 'business'
  ));
