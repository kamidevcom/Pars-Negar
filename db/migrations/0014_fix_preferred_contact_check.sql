-- Align preferred_contact with the current form contract:
-- phone | message | email (messenger details live in payload.messageChannel).

ALTER TABLE form_submissions
  DROP CONSTRAINT IF EXISTS form_submissions_preferred_contact_check;

UPDATE form_submissions
SET preferred_contact = 'message'
WHERE preferred_contact IN ('telegram', 'whatsapp', 'sms', 'eitaa', 'bale');

ALTER TABLE form_submissions
  ADD CONSTRAINT form_submissions_preferred_contact_check
  CHECK (preferred_contact IN ('phone', 'message', 'email'));
