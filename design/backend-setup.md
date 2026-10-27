# Form submission backend

## What it does

- `POST /api/submissions` accepts project inquiries, consultation requests and contact-page messages.
- The API validates and normalizes data on the server, enforces a 16 KB request limit, checks the same-origin request, and applies a PostgreSQL-backed rate limit (5 submissions per IP per 10-minute window).
- Names, contact details and form fields are stored in `form_submissions`. Raw IP addresses are never stored; only a keyed SHA-256 hash is kept temporarily in `submission_rate_limits`.
- Success responses include a database-backed reference number. If persistence fails, forms show an error instead of reporting false success.

## Configure the database

1. Create a PostgreSQL database and set `DATABASE_URL` using its server-side connection string. The archived Neon `print-shop` project is intentionally not used.
2. Generate a separate random secret for `SUBMISSION_HASH_SECRET` (for example with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`). Keep both values in the deployment's secret environment variables; never put either in browser code.
3. Apply `db/migrations/0001_form_submissions.sql` once to that database.
4. Restart the application. Without a configured database, form submissions return a temporary-unavailable error and are not reported as saved.

The existing success text describes the follow-up flow. Email delivery and an authenticated inbox are not configured by this database-backed form submission API.
