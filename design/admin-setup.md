# Admin submissions panel

The admin panel is available at `/admin`. It uses a single administrator password and signed, HTTP-only session cookies. Requests, internal notes, catalog data, and site content are only returned by authenticated admin APIs. Request operations live at `/admin`; service and package catalog management lives at `/admin/catalog`; articles, portfolio projects, FAQs, and selected homepage text live at `/admin/content`.

## Required server environment

- `ADMIN_PASSWORD`: a unique password of at least 16 characters for the panel.
- `ADMIN_SESSION_SECRET`: at least 32 random characters used to sign sessions and hash login rate-limit keys.
- `DATABASE_URL`: the Neon connection string for the `pars_negar` database.

Generate a session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Configure all three values in the local server environment and in the production hosting provider. Never commit the values.

The request panel supports listing and filtering submissions, pagination, status changes, and private internal notes. Statuses are `new`, `in_progress`, `completed`, and `cancelled`. Login attempts are limited per client address using the database rate-limit table.

The catalog panel supports creating and editing services and packages, editing their display order and relationships, previewing their public pages, and publishing or unpublishing them. Apply `db/migrations/0003_service_package_catalog.sql` before using catalog management. Catalog writes run in a database transaction and invalidate the public catalog cache.

The content panel supports creating and editing articles, portfolio projects, and FAQs, plus the homepage tagline and description. It supports drafts, publication, URL slugs, image URLs, display order, and an in-panel content preview. Apply `db/migrations/0004_site_content.sql` before using `/admin/content`; the migration creates the `site_content_entries` table. Existing static content remains visible until an entry is edited, unpublished, or archived in the panel. Published updates invalidate their public content cache.

The settings page at `/admin/settings` manages public contact details, social links, and the Telegram destination for new request notifications. Keep the bot token in the server environment as `TELEGRAM_BOT_TOKEN`; the destination can be changed in the panel. `/admin/reports` provides date, type, and status filters and a CSV export capped at 10,000 rows. `/admin/audit` lists recent administrator logins and changes to submissions, the catalog, content, and settings. Apply `db/migrations/0005_admin_settings_audit.sql` before using those pages.

The `0002_admin_submissions.sql` migration has been applied to the production `pars_negar` database. For a fresh database, apply it after `0001_form_submissions.sql`.
