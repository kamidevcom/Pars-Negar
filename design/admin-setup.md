# Admin submissions panel

The request management panel is available at `/admin`. It uses a single administrator password and signed, HTTP-only session cookies. Requests and internal notes are only returned by the authenticated admin API.

## Required server environment

- `ADMIN_PASSWORD`: a unique password of at least 16 characters for the panel.
- `ADMIN_SESSION_SECRET`: at least 32 random characters used to sign sessions and hash login rate-limit keys.
- `DATABASE_URL`: the Neon connection string for the `pars_negar` database.

Generate a session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Configure all three values in the local server environment and in the production hosting provider. Never commit the values.

The panel supports listing and filtering submissions, pagination, status changes, and private internal notes. Statuses are `new`, `in_progress`, `completed`, and `cancelled`. Login attempts are limited per client address using the database rate-limit table.

The `0002_admin_submissions.sql` migration has been applied to the production `pars_negar` database. For a fresh database, apply it after `0001_form_submissions.sql`.
