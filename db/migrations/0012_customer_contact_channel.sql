-- Optional preferred contact channel for existing and future customers.
ALTER TABLE print_customers
  ADD COLUMN IF NOT EXISTS contact_channel TEXT;

ALTER TABLE print_customers
  DROP CONSTRAINT IF EXISTS print_customers_contact_channel_check;

ALTER TABLE print_customers
  ADD CONSTRAINT print_customers_contact_channel_check
  CHECK (contact_channel IS NULL OR contact_channel IN (
    'phone', 'sms', 'telegram', 'eitaa', 'bale', 'instagram', 'whatsapp', 'email', 'other'
  ));
